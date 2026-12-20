(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const accountList = $("accountList");
  const statusMessage = $("statusMessage");
  const emptyState = $("emptyState");
  const searchInput = $("searchInput");
  const refreshButton = $("refreshButton");
  const logoutButton = $("logoutButton");
  const scoresList = $("scoresList");
  const scoresStatus = $("scoresStatus");
  const scoresEmptyState = $("scoresEmptyState");
  const scoreGameFilter = $("scoreGameFilter");
  const scoreRefreshButton = $("scoreRefreshButton");
  const clearScoresButton = $("clearScoresButton");
  let accounts = [];
  let scores = [];
  let busy = false;
  let scoresBusy = false;

  async function api(path, body) {
    const response = await fetch(path, {
      method: body === undefined ? "GET" : "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: body === undefined
        ? { "Accept": "application/json" }
        : { "Accept": "application/json", "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    let data = {};
    try { data = await response.json(); } catch (_) {}
    if (!response.ok || data.ok === false) {
      throw new Error(data.message || "Die Anfrage ist fehlgeschlagen.");
    }
    return data;
  }

  function dateLabel(seconds) {
    if (!Number.isFinite(Number(seconds))) return "Unbekanntes Datum";
    return new Intl.DateTimeFormat("de-DE", {
      dateStyle: "medium", timeStyle: "short"
    }).format(new Date(Number(seconds) * 1000));
  }

  function updateStats() {
    const banned = accounts.filter(account => account.isBanned).length;
    $("totalCount").textContent = String(accounts.length);
    $("activeCount").textContent = String(accounts.length - banned);
    $("bannedCount").textContent = String(banned);
  }

  function makeButton(label, className, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = label;
    button.addEventListener("click", action);
    return button;
  }

  function render() {
    accountList.replaceChildren();
    const query = searchInput.value.trim().toLocaleLowerCase("de");
    const visible = accounts.filter(account =>
      account.username.toLocaleLowerCase("de").includes(query)
    );

    for (const account of visible) {
      const row = document.createElement("article");
      row.className = "account-row";

      const info = document.createElement("div");
      info.className = "account-info";
      const username = document.createElement("h3");
      username.className = "account-name";
      username.textContent = account.username;
      const meta = document.createElement("p");
      meta.className = "account-meta";
      meta.textContent = "Erstellt: " + dateLabel(account.createdAt);
      info.append(username, meta);

      if (account.isBanned && account.banReason) {
        const reason = document.createElement("p");
        reason.className = "account-reason";
        reason.textContent = "Sperrgrund: " + account.banReason;
        info.append(reason);
      }

      const actions = document.createElement("div");
      actions.className = "account-actions";
      const state = document.createElement("span");
      state.className = "status-pill " + (account.isAdmin ? "status-admin" : account.isBanned ? "status-banned" : "status-active");
      state.textContent = account.isAdmin ? "Admin-Konto" : account.isBanned ? "Gesperrt" : "Aktiv";
      actions.append(state);

      if (!account.isAdmin) {
        if (account.isBanned) {
          actions.append(makeButton("Entbannen", "action-button", () => changeBan(account, false)));
        } else {
          actions.append(makeButton("Bannen", "action-button", () => changeBan(account, true)));
        }
        actions.append(makeButton("Löschen", "action-button danger", () => deleteAccount(account)));
      }

      row.append(info, actions);
      accountList.append(row);
    }

    emptyState.hidden = visible.length !== 0;
    updateStats();
  }

  async function loadAccounts() {
    if (busy) return;
    busy = true;
    refreshButton.disabled = true;
    statusMessage.textContent = "Konten werden geladen …";
    try {
      const data = await api("/api/auth/admin/accounts");
      accounts = Array.isArray(data.accounts) ? data.accounts : [];
      statusMessage.textContent = accounts.length + (accounts.length === 1 ? " Konto gefunden." : " Konten gefunden.");
      render();
    } catch (error) {
      statusMessage.textContent = error.message;
      if (/Kein Zugriff|nicht angemeldet|Zugriff/i.test(error.message)) {
        window.location.replace("/");
      }
    } finally {
      busy = false;
      refreshButton.disabled = false;
    }
  }

  async function changeBan(account, shouldBan) {
    const verb = shouldBan ? "sperren" : "entsperren";
    let reason = "";
    if (shouldBan) {
      reason = window.prompt("Optionaler Grund für die Sperre:", "");
      if (reason === null) return;
      reason = reason.trim();
      if (reason.length > 200) {
        window.alert("Der Sperrgrund darf höchstens 200 Zeichen lang sein.");
        return;
      }
    }
    if (!window.confirm("Konto „" + account.username + "“ wirklich " + verb + "?")) return;

    try {
      await api(shouldBan ? "/api/auth/admin/ban" : "/api/auth/admin/unban", {
        userId: account.id, reason
      });
      await loadAccounts();
    } catch (error) {
      window.alert(error.message);
    }
  }

  async function deleteAccount(account) {
    const confirmed = window.confirm(
      "Konto „" + account.username + "“ dauerhaft löschen?\n\nAlle Sitzungen dieses Kontos werden beendet. Diese Aktion kann nicht rückgängig gemacht werden."
    );
    if (!confirmed) return;

    try {
      await api("/api/auth/admin/delete", {
        userId: account.id, confirmUsername: account.username
      });
      await loadAccounts();
    } catch (error) {
      window.alert(error.message);
    }
  }

  function gameLabel(gameId) {
    const labels = {
      "2048": "2048",
      pong: "Pong",
      "lunar-lander": "Lunar Lander",
      "tidal-sorter": "Tidal Sorter",
      "rail-switch": "Rail Switch",
      "prism-maze": "Prism Maze",
      "orbit-courier": "Orbit Courier",
      snake: "Snake",
      "road-hopper": "Road Hopper",
      "brick-breaker": "Brick Breaker",
      "asteroid-drift": "Asteroid Drift",
      "space-defender": "Space Defender",
      "cloud-hop": "Cloud Hop",
      "sky-climber": "Sky Climber",
      "memory-match": "Memory Match",
      minesweeper: "Minesweeper",
      "simon-sequence": "Simon Sequence",
      "mole-mania": "Mole Mania",
      "bubble-burst": "Bubble Burst",
      "tower-stack": "Tower Stack",
      "neon-dash": "Neon Dash",
      "orbit-guard": "Orbit Guard",
      "reaction-rush": "Reaction Rush",
      "laser-logic": "Laser Logic",
      "laser-logic-no-hints": "Laser Logic – Ohne Hinweise",
      "laser-logic-hints": "Laser Logic – Mit Hinweisen"
    };
    const match=gameId.match(/^(.*)-(easy|medium|hard)(?:-(no-hints|hints))?$/);
    if(match){
      const base=labels[match[1]]||match[1];
      const difficulty=match[2][0].toUpperCase()+match[2].slice(1);
      const hintLabel=match[3]==="hints"?" · Mit Hinweisen":match[3]==="no-hints"?" · Ohne Hinweise":"";
      return base+" · "+difficulty+hintLabel;
    }
    return labels[gameId] || gameId;
  }

  function renderScores() {
    const selected = scoreGameFilter.value || "all";
    const games = [...new Set(scores.map(score => score.gameId))].sort();
    scoreGameFilter.replaceChildren();
    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "Alle Spiele";
    scoreGameFilter.append(allOption);
    for (const gameId of games) {
      const option = document.createElement("option");
      option.value = gameId;
      option.textContent = gameLabel(gameId);
      scoreGameFilter.append(option);
    }
    scoreGameFilter.value = games.includes(selected) ? selected : "all";

    scoresList.replaceChildren();
    const visible = scores.filter(score =>
      scoreGameFilter.value === "all" || score.gameId === scoreGameFilter.value
    );

    for (const score of visible) {
      const row = document.createElement("article");
      row.className = "account-row score-row";

      const info = document.createElement("div");
      info.className = "account-info";
      const title = document.createElement("h3");
      title.className = "account-name";
      title.textContent = score.username;
      const meta = document.createElement("p");
      meta.className = "account-meta";
      meta.textContent = gameLabel(score.gameId) + " · " +
        (score.gameId.startsWith("memory-match-") || score.gameId.startsWith("laser-logic-") || score.gameId === "memory-match" || score.gameId === "laser-logic" ? "Züge: " : "Highscore: ") +
        Number(score.score).toLocaleString("de-DE");
      const date = document.createElement("p");
      date.className = "account-meta";
      date.textContent = "Zuletzt verbessert: " + dateLabel(score.updatedAt);
      info.append(title, meta, date);

      const actions = document.createElement("div");
      actions.className = "account-actions";
      actions.append(makeButton("Highscore löschen", "action-button danger", () => deleteScore(score)));
      row.append(info, actions);
      scoresList.append(row);
    }

    scoresEmptyState.hidden = visible.length !== 0;
  }

  async function loadScores() {
    if (scoresBusy) return;
    scoresBusy = true;
    scoreRefreshButton.disabled = true;
    clearScoresButton.disabled = true;
    scoresStatus.textContent = "Highscores werden geladen …";
    try {
      const data = await api("/api/auth/admin/scores");
      scores = Array.isArray(data.scores) ? data.scores : [];
      scoresStatus.textContent = scores.length
        ? scores.length + (scores.length === 1 ? " Highscore gefunden." : " Highscores gefunden.")
        : "Noch keine Highscores gespeichert.";
      renderScores();
      clearScoresButton.disabled = scores.length === 0;
    } catch (error) {
      scoresStatus.textContent = error.message;
    } finally {
      scoresBusy = false;
      scoreRefreshButton.disabled = false;
      if (scores.length > 0) clearScoresButton.disabled = false;
    }
  }

  async function deleteScore(score) {
    if (!window.confirm(
      "Highscore von „" + score.username + "“ für „" + gameLabel(score.gameId) +
      "“ wirklich löschen? Der Wert wird aus der Rangliste entfernt."
    )) return;

    try {
      await api("/api/auth/admin/scores/delete", {
        gameId: score.gameId,
        userId: score.userId
      });
      scores=scores.filter(entry=>!(entry.gameId===score.gameId&&entry.userId===score.userId));
      renderScores();
      scoresStatus.textContent="Highscore gelöscht.";
    } catch (error) {
      window.alert(error.message);
    }
  }

  async function clearAllScores() {
    if (!scores.length) return;
    if (!window.confirm(
      "Wirklich alle Highscores aus allen Spielen löschen? Diese Aktion kann nicht rückgängig gemacht werden."
    )) return;

    const confirmation = window.prompt(
      "Bitte zur Bestätigung genau ALLE HIGHSCORES LÖSCHEN eingeben:"
    );
    if (confirmation !== "ALLE HIGHSCORES LÖSCHEN") {
      if (confirmation !== null) window.alert("Die Bestätigung stimmt nicht überein. Es wurde nichts gelöscht.");
      return;
    }

    clearScoresButton.disabled = true;
    try {
      const result = await api("/api/auth/admin/scores/clear", {
        confirmText: confirmation
      });
      scores = [];
      renderScores();
      scoresStatus.textContent = Number(result.deleted || 0) + " Highscores gelöscht.";
    } catch (error) {
      window.alert(error.message);
      clearScoresButton.disabled = false;
    }
  }

  searchInput.addEventListener("input", render);
  refreshButton.addEventListener("click", loadAccounts);
  scoreRefreshButton.addEventListener("click", loadScores);
  scoreGameFilter.addEventListener("change", renderScores);
  clearScoresButton.addEventListener("click", clearAllScores);
  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    try {
      await api("/api/auth/logout", {});
      window.location.replace("/");
    } catch (error) {
      window.alert(error.message);
      logoutButton.disabled = false;
    }
  });

  loadAccounts();
  loadScores();
})();
