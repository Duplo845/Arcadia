const SESSION_COOKIE = "arcadia_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;
const encoder = new TextEncoder();

let schemaReady = false;
let schemaInitPromise = null;

async function ensureSchema(db) {
  if (schemaReady) return;
  if (!schemaInitPromise) {
    schemaInitPromise = (async () => {
      await db.batch([
        db.prepare(`CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY NOT NULL,
          username TEXT NOT NULL,
          username_norm TEXT NOT NULL UNIQUE,
          password_salt TEXT,
          password_hash TEXT,
          recovery_salt TEXT NOT NULL,
          recovery_hash TEXT NOT NULL,
          created_at INTEGER NOT NULL,
          is_banned INTEGER NOT NULL DEFAULT 0,
          banned_at INTEGER,
          ban_reason TEXT,
          CHECK (
            (password_salt IS NULL AND password_hash IS NULL)
            OR
            (password_salt IS NOT NULL AND password_hash IS NOT NULL)
          )
        )`),
        db.prepare(`CREATE TABLE IF NOT EXISTS sessions (
          token_hash TEXT PRIMARY KEY NOT NULL,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          created_at INTEGER NOT NULL,
          expires_at INTEGER NOT NULL
        )`),
        db.prepare("CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id)"),
        db.prepare("CREATE INDEX IF NOT EXISTS idx_sessions_expiration ON sessions(expires_at)"),
        db.prepare(`CREATE TABLE IF NOT EXISTS auth_attempts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          ip_hash TEXT NOT NULL,
          action TEXT NOT NULL,
          attempted_at INTEGER NOT NULL
        )`),
        db.prepare("CREATE INDEX IF NOT EXISTS idx_auth_attempts_rate ON auth_attempts(ip_hash, action, attempted_at)"),
        db.prepare(`CREATE TABLE IF NOT EXISTS game_scores (
          game_id TEXT NOT NULL,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          best_score INTEGER NOT NULL CHECK(best_score >= 0),
          updated_at INTEGER NOT NULL,
          hint_used INTEGER NOT NULL DEFAULT -1,
          PRIMARY KEY (game_id, user_id)
        )`),
        db.prepare("CREATE INDEX IF NOT EXISTS idx_game_scores_leaderboard ON game_scores(game_id, best_score DESC, updated_at ASC)"),
        db.prepare(`CREATE TABLE IF NOT EXISTS app_migrations (
          migration_id TEXT PRIMARY KEY NOT NULL,
          applied_at INTEGER NOT NULL
        )`)
      ]);

      // Convert legacy Snake scores once from 10 points per apple to 1 point per apple.
      // The update and marker insert run atomically, making this safe across Worker isolates.
      await db.batch([
        db.prepare(
          "UPDATE game_scores SET best_score = CAST(best_score / 10 AS INTEGER) WHERE game_id = 'snake' AND NOT EXISTS (SELECT 1 FROM app_migrations WHERE migration_id = 'snake-score-unit-v1')"
        ),
        db.prepare(
          "INSERT OR IGNORE INTO app_migrations (migration_id, applied_at) VALUES ('snake-score-unit-v1', ?1)"
        ).bind(Math.floor(Date.now() / 1000))
      ]);

      // Old Memory Match leaderboard values counted matched pairs, not moves.
      // Discard those incompatible legacy values once before switching to lowest-moves ranking.
      await db.batch([
        db.prepare(
          "DELETE FROM game_scores WHERE game_id = 'memory-match' AND NOT EXISTS (SELECT 1 FROM app_migrations WHERE migration_id = 'memory-match-moves-v1')"
        ),
        db.prepare(
          "INSERT OR IGNORE INTO app_migrations (migration_id, applied_at) VALUES ('memory-match-moves-v1', ?1)"
        ).bind(Math.floor(Date.now() / 1000))
      ]);

      // Laser Logic previously stored derived points, not moves. Clear those incompatible values once.
      await db.batch([
        db.prepare(
          "DELETE FROM game_scores WHERE game_id = 'laser-logic' AND NOT EXISTS (SELECT 1 FROM app_migrations WHERE migration_id = 'laser-logic-moves-v1')"
        ),
        db.prepare(
          "INSERT OR IGNORE INTO app_migrations (migration_id, applied_at) VALUES ('laser-logic-moves-v1', ?1)"
        ).bind(Math.floor(Date.now() / 1000))
      ]);

      // Prism Maze used derived points before switching to elapsed seconds.
      // Remove only incompatible Prism Maze scores once, before accepting time-based records.
      await db.batch([
        db.prepare(
          "DELETE FROM game_scores WHERE (game_id = 'prism-maze' OR game_id LIKE 'prism-maze-%') AND NOT EXISTS (SELECT 1 FROM app_migrations WHERE migration_id = 'prism-maze-seconds-v1')"
        ),
        db.prepare(
          "INSERT OR IGNORE INTO app_migrations (migration_id, applied_at) VALUES ('prism-maze-seconds-v1', ?1)"
        ).bind(Math.floor(Date.now() / 1000))
      ]);

      // Add moderation columns to databases created before the admin panel existed.
      const userInfo = await db.prepare("PRAGMA table_info(users)").all();
      const columns = new Set((userInfo.results || []).map(column => column.name));
      const migrations = [
        ["is_banned", "INTEGER NOT NULL DEFAULT 0"],
        ["banned_at", "INTEGER"],
        ["ban_reason", "TEXT"]
      ];
      for (const [column, definition] of migrations) {
        if (columns.has(column)) continue;
        try {
          await db.prepare(`ALTER TABLE users ADD COLUMN ${column} ${definition}`).run();
        } catch (error) {
          const refreshed = await db.prepare("PRAGMA table_info(users)").all();
          const nowPresent = new Set((refreshed.results || []).map(entry => entry.name));
          if (!nowPresent.has(column)) throw error;
        }
      }

      // Existing Laser Logic records predate hint tracking, so keep their status unknown.
      const scoreInfo = await db.prepare("PRAGMA table_info(game_scores)").all();
      const scoreColumns = new Set((scoreInfo.results || []).map(column => column.name));
      if (!scoreColumns.has("hint_used")) {
        try {
          await db.prepare("ALTER TABLE game_scores ADD COLUMN hint_used INTEGER NOT NULL DEFAULT -1").run();
        } catch (error) {
          const refreshed = await db.prepare("PRAGMA table_info(game_scores)").all();
          const nowPresent = new Set((refreshed.results || []).map(entry => entry.name));
          if (!nowPresent.has("hint_used")) throw error;
        }
      }

      // Split known Laser Logic records into separate no-hint and hint-used leaderboards.
      // Entries with unknown hint status are intentionally not assigned to either group.
      await db.batch([
        db.prepare(
          "INSERT OR IGNORE INTO game_scores (game_id, user_id, best_score, updated_at, hint_used) SELECT CASE WHEN hint_used = 1 THEN 'laser-logic-hints' ELSE 'laser-logic-no-hints' END, user_id, best_score, updated_at, hint_used FROM game_scores WHERE game_id = 'laser-logic' AND hint_used IN (0, 1)"
        ),
        db.prepare("DELETE FROM game_scores WHERE game_id = 'laser-logic'"),
        db.prepare(
          "INSERT OR IGNORE INTO app_migrations (migration_id, applied_at) VALUES ('laser-logic-hint-leaderboards-v1', ?1)"
        ).bind(Math.floor(Date.now() / 1000))
      ]);

      // Keep old records and assign them to Medium exactly once.
      const legacyGames = ["snake","road-hopper","brick-breaker","asteroid-drift","space-defender","cloud-hop","sky-climber","memory-match","minesweeper","simon-sequence","mole-mania","bubble-burst","tower-stack","neon-dash","orbit-guard","reaction-rush"];
      const difficultyMigration = legacyGames.flatMap(gameId => [
        db.prepare("INSERT OR IGNORE INTO game_scores (game_id,user_id,best_score,updated_at,hint_used) SELECT ?1,user_id,best_score,updated_at,hint_used FROM game_scores WHERE game_id=?2 AND NOT EXISTS (SELECT 1 FROM app_migrations WHERE migration_id='difficulty-leaderboards-v1')").bind(gameId+"-medium",gameId),
        db.prepare("DELETE FROM game_scores WHERE game_id=?1 AND NOT EXISTS (SELECT 1 FROM app_migrations WHERE migration_id='difficulty-leaderboards-v1')").bind(gameId)
      ]);
      difficultyMigration.push(
        db.prepare("INSERT OR IGNORE INTO game_scores (game_id,user_id,best_score,updated_at,hint_used) SELECT 'laser-logic-medium-no-hints',user_id,best_score,updated_at,hint_used FROM game_scores WHERE game_id='laser-logic-no-hints' AND NOT EXISTS (SELECT 1 FROM app_migrations WHERE migration_id='difficulty-leaderboards-v1')"),
        db.prepare("DELETE FROM game_scores WHERE game_id='laser-logic-no-hints' AND NOT EXISTS (SELECT 1 FROM app_migrations WHERE migration_id='difficulty-leaderboards-v1')"),
        db.prepare("INSERT OR IGNORE INTO game_scores (game_id,user_id,best_score,updated_at,hint_used) SELECT 'laser-logic-medium-hints',user_id,best_score,updated_at,hint_used FROM game_scores WHERE game_id='laser-logic-hints' AND NOT EXISTS (SELECT 1 FROM app_migrations WHERE migration_id='difficulty-leaderboards-v1')"),
        db.prepare("DELETE FROM game_scores WHERE game_id='laser-logic-hints' AND NOT EXISTS (SELECT 1 FROM app_migrations WHERE migration_id='difficulty-leaderboards-v1')"),
        db.prepare("INSERT OR IGNORE INTO app_migrations (migration_id,applied_at) VALUES ('difficulty-leaderboards-v1',?1)").bind(Math.floor(Date.now()/1000))
      );
      await db.batch(difficultyMigration);

      schemaReady = true;
    })();
  }
  try {
    await schemaInitPromise;
  } catch (error) {
    schemaInitPromise = null;
    throw error;
  }
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...headers
    }
  });
}

function base64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function fromBase64url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

function randomToken(bytes = 32) {
  return base64url(crypto.getRandomValues(new Uint8Array(bytes)));
}

async function sha256Hex(value) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
  return [...digest].map(byte => byte.toString(16).padStart(2, "0")).join("");
}

function constantTimeEqual(left, right) {
  if (typeof left !== "string" || typeof right !== "string" || left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return diff === 0;
}

function readCookie(request, name) {
  const cookie = request.headers.get("Cookie") || "";
  for (const part of cookie.split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key === name) return value.join("=");
  }
  return null;
}

function sessionCookie(value, maxAge = SESSION_TTL_SECONDS) {
  return `${SESSION_COOKIE}=${value}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
}

function originAllowed(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function isAdminUser(user, env) {
  const configuredUsername = typeof env.ARCADIA_ADMIN_USERNAME === "string"
    ? env.ARCADIA_ADMIN_USERNAME.trim().toLowerCase()
    : "";
  return Boolean(user && configuredUsername && user.username.toLowerCase() === configuredUsername);
}

async function parseBody(request) {
  const length = Number(request.headers.get("Content-Length") || 0);
  if (length > 4096) throw new Error("BODY_TOO_LARGE");
  return request.json();
}

async function rateLimit(db, request, action, limit, windowSeconds) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const ipHash = await sha256Hex(ip);
  const now = Math.floor(Date.now() / 1000);
  const recent = await db.prepare(
    "SELECT COUNT(*) AS total FROM auth_attempts WHERE ip_hash = ?1 AND action = ?2 AND attempted_at > ?3"
  ).bind(ipHash, action, now - windowSeconds).first();

  await db.prepare(
    "INSERT INTO auth_attempts (ip_hash, action, attempted_at) VALUES (?1, ?2, ?3)"
  ).bind(ipHash, action, now).run();

  if (now % 97 < 2) {
    await db.prepare("DELETE FROM auth_attempts WHERE attempted_at < ?1")
      .bind(now - 86400).run();
  }
  return Number(recent?.total || 0) < limit;
}

async function createSession(db, userId) {
  const token = randomToken(32);
  const tokenHash = await sha256Hex(token);
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + SESSION_TTL_SECONDS;

  await db.prepare(
    "INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?1, ?2, ?3, ?4)"
  ).bind(tokenHash, userId, now, expiresAt).run();

  await db.prepare("DELETE FROM sessions WHERE expires_at <= ?1").bind(now).run();
  return token;
}

async function currentUser(request, db) {
  const token = readCookie(request, SESSION_COOKIE);
  if (!token || token.length > 100) return null;
  const tokenHash = await sha256Hex(token);
  const now = Math.floor(Date.now() / 1000);
  return db.prepare(
    "SELECT users.id, users.username FROM sessions JOIN users ON users.id = sessions.user_id WHERE sessions.token_hash = ?1 AND sessions.expires_at > ?2 AND COALESCE(users.is_banned, 0) = 0"
  ).bind(tokenHash, now).first();
}

async function handleAuth(request, env, diagnostic) {
  if (!env.DB) return json({
    ok: false,
    code: "database_not_configured",
    message: "Die Arcadia-Kontodatenbank ist noch nicht verbunden."
  }, 503);

  const db = env.DB;
  diagnostic.stage = "database_schema";
  await ensureSchema(db);
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === "/api/auth/health" && request.method === "GET") {
    diagnostic.stage = "health_database_probe";
    const probe = await db.prepare("SELECT 1 AS connected").first();
    return json({
      ok: true,
      database: probe && probe.connected === 1 ? "connected" : "unknown",
      schema: "ready",
      authVersion: "browser-pbkdf2-v1"
    });
  }

  if (request.method === "POST" && !originAllowed(request)) {
    return json({ ok: false, message: "Ungültige Anfrage." }, 403);
  }

  if (path === "/api/leaderboards/personal" && request.method === "GET") {
    diagnostic.stage = "leaderboard_personal_authorize";
    const user = await currentUser(request, db);
    if (!user) return json({ ok: false, code: "login_required", message: "Bitte melde dich an." }, 401);

    diagnostic.stage = "leaderboard_personal_fetch";
    const result = await db.prepare(
      "SELECT game_id, best_score FROM game_scores WHERE user_id = ?1"
    ).bind(user.id).all();
    const scores = {};
    for (const entry of result.results || []) scores[entry.game_id] = Number(entry.best_score);
    return json({ ok: true, scores });
  }

  if (path === "/api/leaderboards/batch" && request.method === "GET") {
    const requested = (url.searchParams.get("games") || "").split(",").filter(Boolean);
    const gameIds = [...new Set(requested)];
    if (!gameIds.length || gameIds.length > 6 ||
        gameIds.some(gameId => !/^[a-z0-9][a-z0-9-]{0,39}$/.test(gameId))) {
      return json({ ok: false, message: "Ungültige Spielauswahl." }, 400);
    }
    diagnostic.stage = "leaderboard_batch_fetch";
    const placeholders = gameIds.map((_, index) => "?" + (index + 1)).join(", ");
    const result = await db.prepare(
      "SELECT game_scores.game_id, users.username, game_scores.best_score FROM game_scores JOIN users ON users.id = game_scores.user_id WHERE game_scores.game_id IN (" + placeholders + ") AND COALESCE(users.is_banned, 0) = 0 ORDER BY game_scores.game_id ASC, CASE WHEN (game_scores.game_id IN ('memory-match','laser-logic','laser-logic-no-hints','laser-logic-hints','prism-maze') OR game_scores.game_id LIKE 'memory-match-%' OR game_scores.game_id LIKE 'laser-logic-%' OR game_scores.game_id LIKE 'prism-maze-%') THEN game_scores.best_score END ASC, CASE WHEN NOT (game_scores.game_id IN ('memory-match','laser-logic','laser-logic-no-hints','laser-logic-hints','prism-maze') OR game_scores.game_id LIKE 'memory-match-%' OR game_scores.game_id LIKE 'laser-logic-%' OR game_scores.game_id LIKE 'prism-maze-%') THEN game_scores.best_score END DESC, game_scores.updated_at ASC, users.username_norm ASC"
    ).bind(...gameIds).all();
    const leaderboards = Object.fromEntries(gameIds.map(gameId => [gameId, []]));
    for (const entry of result.results || []) {
      const entries = leaderboards[entry.game_id];
      entries.push({
        rank: entries.length + 1,
        username: entry.username,
        score: entry.best_score
      });
    }
    return json({ ok: true, leaderboards });
  }

  const leaderboardMatch = path.match(/^\/api\/leaderboards\/([a-z0-9][a-z0-9-]{0,39})$/);
  if (leaderboardMatch && request.method === "GET") {
    const gameId = leaderboardMatch[1];
    diagnostic.stage = "leaderboard_fetch";
    const result = await db.prepare(
      "SELECT users.username, game_scores.best_score, game_scores.updated_at, game_scores.hint_used FROM game_scores JOIN users ON users.id = game_scores.user_id WHERE game_scores.game_id = ?1 AND COALESCE(users.is_banned, 0) = 0 ORDER BY CASE WHEN (game_scores.game_id IN ('memory-match','laser-logic','laser-logic-no-hints','laser-logic-hints','prism-maze') OR game_scores.game_id LIKE 'memory-match-%' OR game_scores.game_id LIKE 'laser-logic-%' OR game_scores.game_id LIKE 'prism-maze-%') THEN game_scores.best_score END ASC, CASE WHEN NOT (game_scores.game_id IN ('memory-match','laser-logic','laser-logic-no-hints','laser-logic-hints','prism-maze') OR game_scores.game_id LIKE 'memory-match-%' OR game_scores.game_id LIKE 'laser-logic-%' OR game_scores.game_id LIKE 'prism-maze-%') THEN game_scores.best_score END DESC, game_scores.updated_at ASC, users.username_norm ASC LIMIT 10"
    ).bind(gameId).all();
    const entries = (result.results || []).map((entry, index) => ({
      rank: index + 1,
      username: entry.username,
      score: entry.best_score,
      updatedAt: entry.updated_at,
      hintUsed: gameId==="laser-logic"?(Number(entry.hint_used)===-1?null:Number(entry.hint_used)===1):null
    }));
    return json({ ok: true, gameId, entries });
  }

  if (path === "/api/leaderboards/submit" && request.method === "POST") {
    diagnostic.stage = "leaderboard_submit_authorize";
    const user = await currentUser(request, db);
    if (!user) return json({ ok: false, code: "login_required", message: "Melde dich an, um Highscores zu speichern." }, 401);

    diagnostic.stage = "leaderboard_submit_rate_limit";
    if (!await rateLimit(db, request, "score", 120, 900)) {
      return json({ ok: false, message: "Zu viele Score-Einreichungen. Bitte kurz warten." }, 429);
    }

    let body;
    diagnostic.stage = "leaderboard_submit_parse_body";
    try { body = await parseBody(request); } catch {
      return json({ ok: false, message: "Ungültige Score-Daten." }, 400);
    }
    const gameId = typeof body.gameId === "string" ? body.gameId : "";
    const score = body.score;
    const hintUsed = gameId.startsWith("laser-logic-") && gameId.endsWith("-hints") && !gameId.endsWith("-no-hints");
    if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(gameId) ||
        !Number.isSafeInteger(score) || score < 0 || score > 1000000000) {
      return json({ ok: false, message: "Ungültiger Highscore." }, 400);
    }

    const now = Math.floor(Date.now() / 1000);
    const previous = await db.prepare(
      "SELECT best_score, hint_used FROM game_scores WHERE game_id = ?1 AND user_id = ?2"
    ).bind(gameId, user.id).first();
    const lowerIsBetter = gameId==="memory-match" || gameId.startsWith("memory-match-") ||
      gameId==="laser-logic" || gameId.startsWith("laser-logic-") ||
      gameId==="prism-maze" || gameId.startsWith("prism-maze-");
    const betterScore = !previous || (lowerIsBetter ? score < previous.best_score : score > previous.best_score);
    const improved = betterScore;

    diagnostic.stage = "leaderboard_submit_upsert";
    await db.prepare(
      "INSERT INTO game_scores (game_id, user_id, best_score, updated_at, hint_used) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(game_id, user_id) DO UPDATE SET best_score = CASE WHEN (?6 = 1 AND excluded.best_score < game_scores.best_score) OR (?6 = 0 AND excluded.best_score > game_scores.best_score) THEN excluded.best_score ELSE game_scores.best_score END, updated_at = CASE WHEN (?6 = 1 AND excluded.best_score < game_scores.best_score) OR (?6 = 0 AND excluded.best_score > game_scores.best_score) THEN excluded.updated_at ELSE game_scores.updated_at END, hint_used = CASE WHEN (?6 = 1 AND excluded.best_score < game_scores.best_score) OR (?6 = 0 AND excluded.best_score > game_scores.best_score) THEN excluded.hint_used ELSE game_scores.hint_used END"
    ).bind(gameId, user.id, score, now, hintUsed?1:0, lowerIsBetter?1:0).run();

    diagnostic.stage = "leaderboard_submit_result";
    const leaderboard = await db.prepare(
      "SELECT users.username, game_scores.best_score FROM game_scores JOIN users ON users.id = game_scores.user_id WHERE game_scores.game_id = ?1 AND COALESCE(users.is_banned, 0) = 0 ORDER BY CASE WHEN (game_scores.game_id IN ('memory-match','laser-logic','laser-logic-no-hints','laser-logic-hints','prism-maze') OR game_scores.game_id LIKE 'memory-match-%' OR game_scores.game_id LIKE 'laser-logic-%' OR game_scores.game_id LIKE 'prism-maze-%') THEN game_scores.best_score END ASC, CASE WHEN NOT (game_scores.game_id IN ('memory-match','laser-logic','laser-logic-no-hints','laser-logic-hints','prism-maze') OR game_scores.game_id LIKE 'memory-match-%' OR game_scores.game_id LIKE 'laser-logic-%' OR game_scores.game_id LIKE 'prism-maze-%') THEN game_scores.best_score END DESC, game_scores.updated_at ASC, users.username_norm ASC LIMIT 10"
    ).bind(gameId).all();
    const entries = (leaderboard.results || []).map((entry, index) => ({
      rank: index + 1,
      username: entry.username,
      score: entry.best_score
    }));
    return json({
      ok: true,
      gameId,
      bestScore: improved ? score : (previous ? previous.best_score : score),
      improved,
      entries
    });
  }

  if (path === "/api/auth/me" && request.method === "GET") {
    diagnostic.stage = "session_lookup";
    const user = await currentUser(request, db);
    if (!user) {
      return json({ ok: true, user: null, scores: null }, 200, {
        "Set-Cookie": sessionCookie("", 0)
      });
    }
    diagnostic.stage = "session_scores_fetch";
    const result = await db.prepare(
      "SELECT game_id, best_score FROM game_scores WHERE user_id = ?1"
    ).bind(user.id).all();
    const scores = {};
    for (const entry of result.results || []) scores[entry.game_id] = Number(entry.best_score);
    return json({ ok: true, user: { username: user.username }, scores });
  }

  if (path === "/api/auth/admin/accounts" && request.method === "GET") {
    diagnostic.stage = "admin_accounts_authorize";
    const admin = await currentUser(request, db);
    if (!isAdminUser(admin, env)) return json({ ok: false, message: "Kein Zugriff." }, 403);

    diagnostic.stage = "admin_accounts_list";
    const result = await db.prepare(
      "SELECT id, username, created_at, is_banned, banned_at, ban_reason FROM users ORDER BY created_at ASC"
    ).all();
    return json({
      ok: true,
      accounts: (result.results || []).map(account => ({
        id: account.id,
        username: account.username,
        createdAt: account.created_at,
        isBanned: Boolean(account.is_banned),
        isAdmin: isAdminUser(account, env),
        bannedAt: account.banned_at,
        banReason: account.ban_reason
      }))
    });
  }

  if (path === "/api/auth/admin/scores" && request.method === "GET") {
    diagnostic.stage = "admin_scores_authorize";
    const admin = await currentUser(request, db);
    if (!isAdminUser(admin, env)) return json({ ok: false, message: "Kein Zugriff." }, 403);

    diagnostic.stage = "admin_scores_list";
    const result = await db.prepare(
      "SELECT game_scores.game_id, game_scores.user_id, users.username, game_scores.best_score, game_scores.updated_at, game_scores.hint_used FROM game_scores JOIN users ON users.id = game_scores.user_id ORDER BY game_scores.game_id ASC, CASE WHEN (game_scores.game_id IN ('memory-match','laser-logic','laser-logic-no-hints','laser-logic-hints','prism-maze') OR game_scores.game_id LIKE 'memory-match-%' OR game_scores.game_id LIKE 'laser-logic-%' OR game_scores.game_id LIKE 'prism-maze-%') THEN game_scores.best_score END ASC, CASE WHEN NOT (game_scores.game_id IN ('memory-match','laser-logic','laser-logic-no-hints','laser-logic-hints','prism-maze') OR game_scores.game_id LIKE 'memory-match-%' OR game_scores.game_id LIKE 'laser-logic-%' OR game_scores.game_id LIKE 'prism-maze-%') THEN game_scores.best_score END DESC, users.username_norm ASC"
    ).all();
    return json({
      ok: true,
      scores: (result.results || []).map(score => ({
        gameId: score.game_id,
        userId: score.user_id,
        username: score.username,
        score: score.best_score,
        updatedAt: score.updated_at,
        hintUsed: score.game_id==="laser-logic"?(Number(score.hint_used)===-1?null:Number(score.hint_used)===1):null
      }))
    });
  }

  if (path.startsWith("/api/auth/admin/") && request.method === "POST") {
    diagnostic.stage = "admin_action_origin";
    const origin = request.headers.get("Origin");
    if (!origin || !originAllowed(request)) {
      return json({ ok: false, message: "Ungültige Anfrage." }, 403);
    }

    diagnostic.stage = "admin_action_authorize";
    const admin = await currentUser(request, db);
    if (!isAdminUser(admin, env)) return json({ ok: false, message: "Kein Zugriff." }, 403);

    let body;
    diagnostic.stage = "admin_action_parse_body";
    try { body = await parseBody(request); } catch {
      return json({ ok: false, message: "Ungültige Anfrage." }, 400);
    }

    if (path === "/api/auth/admin/scores/clear") {
      const confirmation = typeof body.confirmText === "string" ? body.confirmText : "";
      if (confirmation !== "ALLE HIGHSCORES LÖSCHEN") {
        return json({ ok: false, message: "Bestätigung stimmt nicht überein." }, 400);
      }
      diagnostic.stage = "admin_scores_clear";
      const result = await db.prepare("DELETE FROM game_scores").run();
      return json({ ok: true, deleted: Number(result.meta?.changes || 0) });
    }

    if (path === "/api/auth/admin/scores/delete") {
      const userId = typeof body.userId === "string" ? body.userId : "";
      const gameId = typeof body.gameId === "string" ? body.gameId : "";
      if (!/^[0-9a-f-]{36}$/i.test(userId) ||
          !/^[a-z0-9][a-z0-9-]{0,39}$/.test(gameId)) {
        return json({ ok: false, message: "Ungültiger Highscore." }, 400);
      }
      diagnostic.stage = "admin_score_delete";
      const result = await db.prepare(
        "DELETE FROM game_scores WHERE game_id = ?1 AND user_id = ?2"
      ).bind(gameId, userId).run();
      return json({ ok: true, deleted: Number(result.meta?.changes || 0) });
    }

    const userId = typeof body.userId === "string" ? body.userId : "";
    if (!/^[0-9a-f-]{36}$/i.test(userId)) {
      return json({ ok: false, message: "Ungültiges Konto." }, 400);
    }

    diagnostic.stage = "admin_action_target_lookup";
    const target = await db.prepare(
      "SELECT id, username FROM users WHERE id = ?1"
    ).bind(userId).first();
    if (!target) return json({ ok: false, message: "Konto nicht gefunden." }, 404);
    if (isAdminUser(target, env)) {
      return json({ ok: false, message: "Das Admin-Konto kann hier nicht verändert werden." }, 403);
    }

    const now = Math.floor(Date.now() / 1000);
    if (path === "/api/auth/admin/ban") {
      const reason = typeof body.reason === "string" ? body.reason.trim() : "";
      if (reason.length > 200) return json({ ok: false, message: "Der Sperrgrund ist zu lang." }, 400);
      diagnostic.stage = "admin_ban_account";
      await db.batch([
        db.prepare("UPDATE users SET is_banned = 1, banned_at = ?1, ban_reason = ?2 WHERE id = ?3")
          .bind(now, reason || null, userId),
        db.prepare("DELETE FROM sessions WHERE user_id = ?1").bind(userId)
      ]);
      return json({ ok: true });
    }

    if (path === "/api/auth/admin/unban") {
      diagnostic.stage = "admin_unban_account";
      await db.prepare(
        "UPDATE users SET is_banned = 0, banned_at = NULL, ban_reason = NULL WHERE id = ?1"
      ).bind(userId).run();
      return json({ ok: true });
    }

    if (path === "/api/auth/admin/delete") {
      const confirmation = typeof body.confirmUsername === "string" ? body.confirmUsername : "";
      if (confirmation !== target.username) {
        return json({ ok: false, message: "Die Bestätigung stimmt nicht überein." }, 400);
      }
      diagnostic.stage = "admin_delete_account";
      await db.batch([
        db.prepare("DELETE FROM sessions WHERE user_id = ?1").bind(userId),
        db.prepare("DELETE FROM game_scores WHERE user_id = ?1").bind(userId),
        db.prepare("DELETE FROM users WHERE id = ?1").bind(userId)
      ]);
      return json({ ok: true });
    }

    return json({ ok: false, message: "Admin-Aktion nicht gefunden." }, 404);
  }

  if (path.startsWith("/api/auth/admin/")) {
    return json({ ok: false, message: "Methode nicht erlaubt." }, 405);
  }

  if (path === "/api/auth/challenge" && request.method === "POST") {
    diagnostic.stage = "challenge_rate_limit";
    if (!await rateLimit(db, request, "challenge", 30, 900)) {
      return json({ ok: false, message: "Zu viele Anfragen. Bitte kurz warten." }, 429);
    }
    let body;
    diagnostic.stage = "challenge_parse_body";
    try { body = await parseBody(request); } catch {
      return json({ ok: false, message: "Ungültige Anfrage." }, 400);
    }
    const username = typeof body.username === "string" ? body.username.trim() : "";
    if (!/^[A-Za-z0-9_-]{3,20}$/.test(username)) {
      return json({ ok: false, message: "Benutzername oder Passwort ist falsch." }, 401);
    }
    diagnostic.stage = "challenge_user_lookup";
    const user = await db.prepare(
      "SELECT password_salt FROM users WHERE username_norm = ?1"
    ).bind(username.toLowerCase()).first();
    return json({ ok: true, passwordSalt: user && user.password_salt ? user.password_salt : null });
  }

  if (path === "/api/auth/register" && request.method === "POST") {
    diagnostic.stage = "register_rate_limit";
    if (!await rateLimit(db, request, "register", 30, 3600)) {
      return json({ ok: false, message: "Zu viele Registrierungen von diesem Anschluss. Bitte später erneut versuchen." }, 429);
    }
    let body;
    diagnostic.stage = "register_parse_body";
    try { body = await parseBody(request); } catch {
      return json({ ok: false, message: "Ungültige Anfrage." }, 400);
    }

    const username = typeof body.username === "string" ? body.username.trim() : "";
    const normalized = username.toLowerCase();
    const passwordSalt = typeof body.passwordSalt === "string" ? body.passwordSalt : null;
    const passwordVerifier = typeof body.passwordVerifier === "string" ? body.passwordVerifier : null;
    if (!/^[A-Za-z0-9_-]{3,20}$/.test(username)) {
      return json({ ok: false, message: "Benutzername: 3–20 Zeichen, nur Buchstaben, Zahlen, _ und -." }, 400);
    }
    const reservedAdminName = typeof env.ARCADIA_ADMIN_USERNAME === "string"
      ? env.ARCADIA_ADMIN_USERNAME.trim().toLowerCase()
      : "";
    if (reservedAdminName && normalized === reservedAdminName) {
      return json({ ok: false, message: "Dieser Benutzername ist reserviert." }, 409);
    }
    if ((passwordSalt === null) !== (passwordVerifier === null)) {
      return json({ ok: false, message: "Ungültige Passwortdaten." }, 400);
    }
    if (passwordSalt !== null &&
        (!/^[A-Za-z0-9_-]{22}$/.test(passwordSalt) ||
         !/^[A-Za-z0-9_-]{43}$/.test(passwordVerifier))) {
      return json({ ok: false, message: "Ungültige Passwortdaten." }, 400);
    }

    const id = crypto.randomUUID();
    const now = Math.floor(Date.now() / 1000);
    const recoveryCode = randomToken(24);
    const recoverySalt = randomToken(16);
    diagnostic.stage = "register_recovery_hash";
    const recoveryHash = await sha256Hex(recoveryCode);

    let passwordHash = null;
    if (passwordVerifier !== null) {
      diagnostic.stage = "register_password_verifier_hash";
      passwordHash = await sha256Hex(passwordVerifier);
    }

    try {
      diagnostic.stage = "register_insert_user";
      await db.prepare(
        "INSERT INTO users (id, username, username_norm, password_salt, password_hash, recovery_salt, recovery_hash, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)"
      ).bind(id, username, normalized, passwordSalt, passwordHash, recoverySalt, recoveryHash, now).run();
    } catch (error) {
      diagnostic.stage = "register_duplicate_check";
      const existing = await db.prepare("SELECT id FROM users WHERE username_norm = ?1").bind(normalized).first();
      if (existing) return json({ ok: false, message: "Dieser Benutzername ist bereits vergeben." }, 409);
      throw error;
    }

    diagnostic.stage = "register_create_session";
    const token = await createSession(db, id);
    return json({
      ok: true,
      user: { username },
      recoveryCode,
      message: "Konto erstellt."
    }, 201, { "Set-Cookie": sessionCookie(token) });
  }

  if (path === "/api/auth/login" && request.method === "POST") {
    diagnostic.stage = "login_rate_limit";
    if (!await rateLimit(db, request, "login", 30, 900)) {
      return json({ ok: false, message: "Zu viele Anmeldeversuche. Bitte 15 Minuten warten." }, 429);
    }
    let body;
    diagnostic.stage = "login_parse_body";
    try { body = await parseBody(request); } catch {
      return json({ ok: false, message: "Ungültige Anfrage." }, 400);
    }

    const username = typeof body.username === "string" ? body.username.trim() : "";
    const credential = typeof body.credential === "string" ? body.credential : "";
    const credentialType = body.credentialType;
    if (!/^[A-Za-z0-9_-]{3,20}$/.test(username) || !credential || credential.length > 160 ||
        !["password", "recovery"].includes(credentialType)) {
      return json({ ok: false, message: "Benutzername oder Anmeldenachweis ist falsch." }, 401);
    }
    if (credentialType === "password" && !/^[A-Za-z0-9_-]{43}$/.test(credential)) {
      return json({ ok: false, message: "Benutzername oder Passwort ist falsch." }, 401);
    }
    if (credentialType === "recovery" && !/^[A-Za-z0-9_-]{32}$/.test(credential)) {
      return json({ ok: false, message: "Benutzername oder Wiederherstellungscode ist falsch." }, 401);
    }

    diagnostic.stage = "login_user_lookup";
    const user = await db.prepare(
      "SELECT id, username, password_salt, password_hash, recovery_hash, is_banned FROM users WHERE username_norm = ?1"
    ).bind(username.toLowerCase()).first();

    if (user && user.is_banned) {
      return json({ ok: false, message: "Dieses Konto wurde gesperrt." }, 403);
    }

    let valid = false;
    if (user && credentialType === "password" && user.password_hash && user.password_salt) {
      diagnostic.stage = "login_verify_password";
      const candidateHash = await sha256Hex(credential);
      valid = constantTimeEqual(candidateHash, user.password_hash) ||
        constantTimeEqual(credential, user.password_hash);
    } else if (user && credentialType === "recovery" && user.recovery_hash) {
      diagnostic.stage = "login_verify_recovery";
      const candidateHash = await sha256Hex(credential);
      valid = constantTimeEqual(candidateHash, user.recovery_hash);
    }

    if (!valid) return json({ ok: false, message: "Benutzername oder Anmeldenachweis ist falsch." }, 401);
    diagnostic.stage = "login_create_session";
    const token = await createSession(db, user.id);
    return json({ ok: true, user: { username: user.username } }, 200, {
      "Set-Cookie": sessionCookie(token)
    });
  }

  if (path === "/api/auth/logout" && request.method === "POST") {
    diagnostic.stage = "logout_session";
    const token = readCookie(request, SESSION_COOKIE);
    if (token && token.length <= 100) {
      const tokenHash = await sha256Hex(token);
      await db.prepare("DELETE FROM sessions WHERE token_hash = ?1").bind(tokenHash).run();
    }
    return json({ ok: true }, 200, { "Set-Cookie": sessionCookie("", 0) });
  }

  return json({ ok: false, message: "API-Endpunkt nicht gefunden." }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (["/admin", "/admin.html", "/admin.css", "/admin.js"].includes(url.pathname)) {
      if (!env.ASSETS || !["GET", "HEAD"].includes(request.method)) {
        return new Response("Not Found", { status: 404 });
      }

      // CSS and JavaScript contain no account data; serve them as ordinary static assets.
      if (url.pathname === "/admin.css" || url.pathname === "/admin.js") {
        return env.ASSETS.fetch(request);
      }

      if (!env.DB) return new Response("Not Found", { status: 404 });
      try {
        await ensureSchema(env.DB);
        const user = await currentUser(request, env.DB);
        if (!isAdminUser(user, env)) return new Response("Not Found", { status: 404 });

        // Cloudflare's default HTML handling redirects /admin.html to /admin.
        // Fetch /admin directly so the asset binding resolves admin.html without a redirect loop.
        const assetUrl = new URL(request.url);
        assetUrl.pathname = "/admin";
        const assetRequest = new Request(assetUrl.toString(), {
          method: request.method,
          headers: request.headers
        });
        return env.ASSETS.fetch(assetRequest);
      } catch (error) {
        console.error("Arcadia admin page failure", {
          name: error && error.name ? error.name : "Error",
          message: error && error.message ? error.message : String(error)
        });
        return new Response("Admin-Seite gerade nicht verfügbar.", { status: 503 });
      }
    }

    if (url.pathname.startsWith("/api/auth/") || url.pathname.startsWith("/api/leaderboards/") || url.pathname === "/api/leaderboards/batch") {
      const diagnostic = { stage: "request_dispatch" };
      try {
        return await handleAuth(request, env, diagnostic);
      } catch (error) {
        const reference = crypto.randomUUID();
        // Keep internal diagnostics in Cloudflare Worker logs; expose only the safe stage label.
        console.error("Arcadia auth failure", {
          reference,
          stage: diagnostic.stage,
          substage: diagnostic.substage || "not_started",
          name: error && error.name ? error.name : "Error",
          message: error && error.message ? error.message : String(error),
          stack: error && error.stack ? error.stack : ""
        });
        return json({
          ok: false,
          code: "internal_error",
          reference,
          stage: diagnostic.stage,
          substage: diagnostic.substage || "not_started",
          message: "Der Kontodienst ist gerade nicht verfügbar. Fehler-ID: " + reference + " (Schritt: " + diagnostic.stage + ", Teil: " + (diagnostic.substage || "not_started") + ")"
        }, 500);
      }
    }
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response("Arcadia assets binding is not configured.", { status: 503 });
  }
};
