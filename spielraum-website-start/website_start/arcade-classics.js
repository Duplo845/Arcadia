(() => {
  "use strict";

  const text = (de, en) => document.documentElement.lang === "en" ? en : de;
  const number = value => Math.max(0, Number(value) || 0);

  function showGame(id) {
    if (id !== "pongGame") pong.pause();
    if (window.arcadiaStopSnake) window.arcadiaStopSnake();
    if (window.arcadiaStopRoad) window.arcadiaStopRoad();
    if (window.arcadiaPauseExtraGames) window.arcadiaPauseExtraGames();
    document.querySelectorAll(".play-section").forEach(panel => { panel.hidden = panel.id !== id; });
    const section = document.getElementById(id);
    section.hidden = false;
    section.scrollIntoView({ behavior: "smooth", block: "start" });
    if (window.ArcadiaScores) {
      window.ArcadiaScores.load(section);
      window.ArcadiaScores.refreshPersonalScores();
    }
  }

  document.querySelectorAll("[data-open-core-game]").forEach(button => {
    button.addEventListener("click", () => showGame(button.dataset.openCoreGame));
  });
  document.querySelectorAll("[data-close-core-game]").forEach(button => {
    button.addEventListener("click", () => {
      const section = document.getElementById(button.dataset.closeCoreGame);
      if (section.id === "pongGame") pong.pause();
      section.hidden = true;
    });
  });
  document.addEventListener("click", event => {
    if (event.target.closest("[data-open-game], [data-open-road], [data-open-extra]")) pong.pause();
  });

  // 2048
  const boardNode = document.getElementById("board2048");
  const scoreNode = document.getElementById("2048Score");
  const bestNode = document.getElementById("2048Best");
  const statusNode = document.getElementById("2048Status");
  const tileNodes = Array.from({ length: 16 }, (_, index) => {
    const tile = document.createElement("div");
    tile.className = "tile-2048";
    tile.setAttribute("role", "gridcell");
    tile.dataset.index = String(index);
    boardNode.append(tile);
    return tile;
  });
  let grid = Array(16).fill(0);
  let score = 0;
  let best = 0;
  let active2048 = false;
  let ended2048 = false;
  try { best = number(localStorage.getItem("arcadia-best-2048")); } catch (_) {}

  function draw2048() {
    grid.forEach((value, index) => {
      const node = tileNodes[index];
      node.textContent = value ? String(value) : "";
      node.dataset.value = value ? String(value) : "empty";
      node.setAttribute("aria-label", value ? String(value) : "leer");
    });
    scoreNode.textContent = String(score);
    bestNode.textContent = String(best);
  }

  function spawnTile() {
    const open = [];
    grid.forEach((value, index) => { if (!value) open.push(index); });
    if (!open.length) return false;
    const index = open[Math.floor(Math.random() * open.length)];
    grid[index] = Math.random() < 0.9 ? 2 : 4;
    return true;
  }

  function status2048(value) { statusNode.textContent = value; }
  function start2048() {
    grid = Array(16).fill(0);
    score = 0;
    active2048 = true;
    ended2048 = false;
    spawnTile(); spawnTile();
    status2048(text("Läuft", "Playing"));
    draw2048();
    boardNode.focus({ preventScroll: true });
  }

  function mergeLine(line) {
    const values = line.filter(Boolean);
    const merged = [];
    for (let i = 0; i < values.length; i++) {
      if (values[i] === values[i + 1]) {
        const value = values[i] * 2;
        merged.push(value);
        score += value;
        i++;
      } else merged.push(values[i]);
    }
    while (merged.length < 4) merged.push(0);
    return merged;
  }

  function move2048(direction) {
    if (!active2048 || ended2048) return;
    const previous = grid.slice();
    for (let lineIndex = 0; lineIndex < 4; lineIndex++) {
      const indexes = Array.from({ length: 4 }, (_, offset) => {
        if (direction === "left") return lineIndex * 4 + offset;
        if (direction === "right") return lineIndex * 4 + (3 - offset);
        if (direction === "up") return offset * 4 + lineIndex;
        return (3 - offset) * 4 + lineIndex;
      });
      const merged = mergeLine(indexes.map(index => grid[index]));
      indexes.forEach((index, offset) => { grid[index] = merged[offset]; });
    }
    if (grid.every((value, index) => value === previous[index])) return;
    spawnTile();
    if (score > best) {
      best = score;
      try { localStorage.setItem("arcadia-best-2048", String(best)); } catch (_) {}
    }
    draw2048();
    if (grid.includes(2048)) status2048(text("2048 erreicht! Weiter geht's.", "2048 reached! Keep going."));
    if (!canMove2048()) finish2048();
  }

  function canMove2048() {
    for (let i = 0; i < 16; i++) {
      if (!grid[i]) return true;
      if (i % 4 < 3 && grid[i] === grid[i + 1]) return true;
      if (i < 12 && grid[i] === grid[i + 4]) return true;
    }
    return false;
  }

  function finish2048() {
    active2048 = false;
    ended2048 = true;
    status2048(text("Keine Züge mehr", "No moves left"));
    if (score > 0 && window.ArcadiaScores) window.ArcadiaScores.submit("2048", score);
  }

  const moves = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right", ArrowUp: "up", w: "up", ArrowDown: "down", s: "down" };
  document.addEventListener("keydown", event => {
    if (document.getElementById("2048Game").hidden) return;
    const direction = moves[event.key.length === 1 ? event.key.toLowerCase() : event.key];
    if (direction) { event.preventDefault(); move2048(direction); }
  });
  let swipeStart = null;
  boardNode.addEventListener("pointerdown", event => { swipeStart = { x: event.clientX, y: event.clientY }; });
  boardNode.addEventListener("pointerup", event => {
    if (!swipeStart) return;
    const dx = event.clientX - swipeStart.x, dy = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    move2048(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
  });
  boardNode.addEventListener("pointercancel", () => { swipeStart = null; });
  document.querySelector("[data-2048-start]").addEventListener("click", start2048);
  document.querySelector("[data-2048-restart]").addEventListener("click", start2048);
  draw2048();

  // Pong against a simple paddle AI.
  const canvas = document.getElementById("pongCanvas");
  const ctx = canvas.getContext("2d");
  const playerNode = document.getElementById("pongPlayerScore");
  const cpuNode = document.getElementById("pongCpuScore");
  const pongBestNode = document.getElementById("pongBest");
  const pongStatusNode = document.getElementById("pongStatus");
  const pong = {
    state: "ready", raf: 0, last: 0, player: 200, cpu: 200, playerScore: 0, cpuScore: 0,
    rallies: 0, ball: { x: 400, y: 250, vx: 300, vy: 115 }, keys: new Set(), best: 0
  };
  try { pong.best = number(localStorage.getItem("arcadia-best-pong")); } catch (_) {}
  const paddleHeight = 100, paddleWidth = 12;

  function resetBall(towardPlayer = false) {
    const angle = (Math.random() * 0.65 - 0.325);
    const speed = 300;
    pong.ball = { x: 400, y: 250, vx: Math.cos(angle) * speed * (towardPlayer ? -1 : 1), vy: Math.sin(angle) * speed };
  }
  function pongStatus(value) { pongStatusNode.textContent = value; }
  function drawPong() {
    ctx.clearRect(0, 0, 800, 500);
    ctx.fillStyle = "#121c2c";
    ctx.fillRect(0, 0, 800, 500);
    ctx.fillStyle = "rgba(185,205,235,.22)";
    for (let y = 12; y < 500; y += 28) ctx.fillRect(397, y, 6, 14);
    ctx.fillStyle = "#8ee6cb";
    ctx.fillRect(30, pong.player, paddleWidth, paddleHeight);
    ctx.fillStyle = "#81a9ff";
    ctx.fillRect(758, pong.cpu, paddleWidth, paddleHeight);
    ctx.fillStyle = "#f4f6fb";
    ctx.beginPath(); ctx.arc(pong.ball.x, pong.ball.y, 9, 0, Math.PI * 2); ctx.fill();
    if (pong.state !== "running") {
      ctx.fillStyle = "rgba(8,12,20,.62)"; ctx.fillRect(0, 0, 800, 500);
      ctx.fillStyle = "#f1f5fc"; ctx.textAlign = "center"; ctx.font = "700 23px system-ui";
      const label = pong.state === "paused" ? text("PAUSE", "PAUSED") : pong.state === "over" ? (pong.playerScore > pong.cpuScore ? text("SIEG", "YOU WIN") : text("NIEDERLAGE", "YOU LOSE")) : text("START ZUM SPIELEN", "PRESS START TO PLAY");
      ctx.fillText(label, 400, 250); ctx.textAlign = "left";
    }
  }
  function syncPong() {
    playerNode.textContent = String(pong.playerScore);
    cpuNode.textContent = String(pong.cpuScore);
    pongBestNode.textContent = String(pong.best);
    drawPong();
  }
  function finishPong() {
    pong.state = "over";
    pongStatus(pong.playerScore > pong.cpuScore ? text("Gewonnen", "Won") : text("Verloren", "Lost"));
    if (pong.rallies > pong.best) {
      pong.best = pong.rallies;
      try { localStorage.setItem("arcadia-best-pong", String(pong.best)); } catch (_) {}
    }
    if (window.ArcadiaScores) window.ArcadiaScores.submit("pong", pong.rallies);
    syncPong();
  }
  function stepPong(now) {
    if (pong.state !== "running") return;
    const dt = Math.min(0.035, (now - (pong.last || now)) / 1000);
    pong.last = now;
    const playerDirection = (pong.keys.has("arrowdown") || pong.keys.has("s") ? 1 : 0) - (pong.keys.has("arrowup") || pong.keys.has("w") ? 1 : 0);
    pong.player = Math.max(0, Math.min(500 - paddleHeight, pong.player + playerDirection * 390 * dt));
    const target = pong.ball.vx > 0 ? pong.ball.y - paddleHeight / 2 : 200;
    pong.cpu += Math.max(-300 * dt, Math.min(300 * dt, target - pong.cpu));
    pong.ball.x += pong.ball.vx * dt;
    pong.ball.y += pong.ball.vy * dt;
    if (pong.ball.y < 9 || pong.ball.y > 491) pong.ball.vy *= -1;
    if (pong.ball.vx < 0 && pong.ball.x < 42 && pong.ball.x > 25 && pong.ball.y >= pong.player - 9 && pong.ball.y <= pong.player + paddleHeight + 9) {
      pong.ball.x = 42; pong.ball.vx = Math.abs(pong.ball.vx) * 1.035;
      pong.ball.vy += ((pong.ball.y - (pong.player + paddleHeight / 2)) / 50) * 85;
      pong.rallies++;
    } else if (pong.ball.vx > 0 && pong.ball.x > 758 && pong.ball.x < 775 && pong.ball.y >= pong.cpu - 9 && pong.ball.y <= pong.cpu + paddleHeight + 9) {
      pong.ball.x = 758; pong.ball.vx = -Math.abs(pong.ball.vx) * 1.025;
      pong.ball.vy += ((pong.ball.y - (pong.cpu + paddleHeight / 2)) / 54) * 75;
      pong.rallies++;
    }
    if (pong.ball.x < -15 || pong.ball.x > 815) {
      if (pong.ball.x < 0) pong.cpuScore++; else pong.playerScore++;
      if (pong.playerScore >= 7 || pong.cpuScore >= 7) { finishPong(); return; }
      resetBall(pong.ball.x > 815);
    }
    syncPong();
    pong.raf = requestAnimationFrame(stepPong);
  }
  function startPong() {
    if (pong.state === "running") return;
    if (pong.state === "over") restartPong();
    pong.state = "running";
    pong.last = 0;
    pongStatus(text("Läuft", "Playing"));
    cancelAnimationFrame(pong.raf);
    pong.raf = requestAnimationFrame(stepPong);
    drawPong();
  }
  pong.pause = () => {
    if (pong.state !== "running") return;
    pong.state = "paused";
    cancelAnimationFrame(pong.raf);
    pongStatus(text("Pausiert", "Paused"));
    drawPong();
  };
  window.arcadiaPauseCoreGames = () => pong.pause();
  function restartPong() {
    cancelAnimationFrame(pong.raf);
    pong.state = "ready"; pong.player = 200; pong.cpu = 200;
    pong.playerScore = 0; pong.cpuScore = 0; pong.rallies = 0;
    resetBall(); pongStatus(text("Bereit", "Ready")); syncPong();
  }
  document.querySelector("[data-pong-start]").addEventListener("click", startPong);
  document.querySelector("[data-pong-pause]").addEventListener("click", pong.pause);
  document.querySelector("[data-pong-restart]").addEventListener("click", restartPong);
  document.addEventListener("keydown", event => {
    if (document.getElementById("pongGame").hidden) return;
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "w", "s"].includes(key)) { event.preventDefault(); pong.keys.add(key); }
  });
  document.addEventListener("keyup", event => pong.keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur", pong.pause);
  document.addEventListener("visibilitychange", () => { if (document.hidden) pong.pause(); });
  canvas.addEventListener("pointermove", event => {
    if (event.pointerType === "mouse" && event.buttons === 0) return;
    const rect = canvas.getBoundingClientRect();
    pong.player = Math.max(0, Math.min(500 - paddleHeight, ((event.clientY - rect.top) / rect.height) * 500 - paddleHeight / 2));
    if (pong.state === "running") drawPong();
  });
  canvas.addEventListener("pointerdown", event => {
    canvas.setPointerCapture(event.pointerId);
    const rect = canvas.getBoundingClientRect();
    pong.player = Math.max(0, Math.min(500 - paddleHeight, ((event.clientY - rect.top) / rect.height) * 500 - paddleHeight / 2));
    if (pong.state === "ready") startPong();
    drawPong();
  });
  window.addEventListener("keydown", event => {
    if (event.key === "Escape") pong.pause();
  });
  document.getElementById("languageToggle").addEventListener("click", () => {
    if (pong.state === "ready") pongStatus(text("Bereit", "Ready"));
    else if (pong.state === "running") pongStatus(text("Läuft", "Playing"));
    else if (pong.state === "paused") pongStatus(text("Pausiert", "Paused"));
  });
  syncPong();
})();
