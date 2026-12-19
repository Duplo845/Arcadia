const translations = {
  de: {
    navLibrary: "Bibliothek", navAbout: "Info", eyebrow: "DEINE SAMMLUNG",
    heroTitle: "Kleine Spiele. Große Pausen.", heroCopy: "Finde etwas zum Spielen – einfach auswählen und loslegen.",
    browseButton: "Bibliothek ansehen", collectionLabel: "DIE SAMMLUNG", libraryTitle: "Bibliothek",
    filterAll: "Alle", filterArcade: "Klassiker", filterPuzzle: "Denken",
    searchPlaceholder: "Spiele durchsuchen…", tagClassic: "Klassiker", tagThinking: "Denken",
    snakeDescription: "Sammle Punkte und pass auf, dass du dich nicht selbst erwischst.",
    "2048Description": "Kombiniere gleiche Zahlen und erreiche den Zielwert.",
    pongDescription: "Ein einfaches Duell mit Ball und zwei Schlägern.",
    roadDescription: "Überquere Straßen und Flüsse, weiche dem Verkehr aus und komm so weit wie möglich.",
    openGame: "Spiel öffnen", playRoad: "Spielen", roadNowPlaying: "ARCADIA ORIGINAL", roadClose: "Schließen ×", roadScoreLabel: "Punkte", roadBestLabel: "Rekord", roadStatusLabel: "Status", roadStart: "Starten", roadPause: "Pause", roadRestart: "Neu starten", roadControlsHint: "Steuerung: Pfeiltasten oder WASD. Auf dem Handy die Richtungstasten verwenden.", playSnake: "Snake spielen", nowPlaying: "JETZT SPIELEN", closeGame: "Schließen ×", scoreLabel: "Punkte", bestLabel: "Bestleistung", gameStatus: "Status", startGame: "Starten", pauseGame: "Pause", restartGame: "Neu starten", controlsHint: "Steuerung: Pfeiltasten oder WASD. Auf dem Handy die Richtungstasten verwenden.", statusReady: "Bereit", statusRunning: "Läuft", statusPaused: "Pausiert", statusOver: "Spiel vorbei", emptyState: "Keine passenden Einträge gefunden.",
    noteTitle: "Ein Ort für kurze Pausen.", noteCopy: "Die Sammlung wächst Schritt für Schritt. Weitere Spiele und Funktionen können später ergänzt werden.",
    footerText: "Mit Sorgfalt gestaltet.", count: n => `${n} Einträge`, coming: "Dieses Spiel bauen wir als Nächstes ein."
  },
  en: {
    navLibrary: "Library", navAbout: "About", eyebrow: "YOUR COLLECTION",
    heroTitle: "Small games. Big breaks.", heroCopy: "Find something to play — choose a game and get started.",
    browseButton: "Explore library", collectionLabel: "THE COLLECTION", libraryTitle: "Library",
    filterAll: "All", filterArcade: "Classics", filterPuzzle: "Puzzles",
    searchPlaceholder: "Search games…", tagClassic: "Classic", tagThinking: "Puzzle",
    snakeDescription: "Collect points and be careful not to run into yourself.",
    "2048Description": "Combine matching numbers and reach the target value.",
    pongDescription: "A simple duel with a ball and two paddles.",
    roadDescription: "Cross roads and rivers, dodge traffic and see how far you can get.",
    openGame: "Open game", playRoad: "Play", roadNowPlaying: "AN ARCADIA ORIGINAL", roadClose: "Close ×", roadScoreLabel: "Score", roadBestLabel: "Best", roadStatusLabel: "Status", roadStart: "Start", roadPause: "Pause", roadRestart: "Restart", roadControlsHint: "Controls: Arrow keys or WASD. On mobile, use the direction buttons.", playSnake: "Play Snake", nowPlaying: "NOW PLAYING", closeGame: "Close ×", scoreLabel: "Score", bestLabel: "Best score", gameStatus: "Status", startGame: "Start", pauseGame: "Pause", restartGame: "Restart", controlsHint: "Controls: Arrow keys or WASD. On mobile, use the direction buttons.", statusReady: "Ready", statusRunning: "Playing", statusPaused: "Paused", statusOver: "Game over", emptyState: "No matching entries found.",
    noteTitle: "A place for short breaks.", noteCopy: "The collection will grow step by step. More games and features can be added later.",
    footerText: "Made with care.", count: n => `${n} entries`, coming: "We’ll add this game next."
  }
};

let language = "de";
let activeFilter = "all";
const cards = [...document.querySelectorAll(".game-card")];
const searchInput = document.getElementById("searchInput");
const toast = document.getElementById("toast");

function setLanguage(next) {
  language = next;
  document.documentElement.lang = language;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    const value = translations[language][key];
    if (typeof value === "string") el.textContent = value;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    el.placeholder = translations[language][el.dataset.i18nPlaceholder];
  });
  document.getElementById("languageToggle").textContent = language === "de" ? "EN" : "DE";
  updateCards();
  if (typeof renderSnakeStatus === "function") renderSnakeStatus();
}

function updateCards() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  let visible = 0;
  cards.forEach(card => {
    const name = language === "de" ? card.dataset.nameDe : card.dataset.nameEn;
    const description = card.querySelector("p").textContent.toLocaleLowerCase();
    const matchesText = name.toLocaleLowerCase().includes(query) || description.includes(query);
    const matchesFilter = activeFilter === "all" || card.dataset.category === activeFilter;
    const show = matchesText && matchesFilter;
    card.hidden = !show;
    if (show) visible++;
  });
  document.getElementById("gameCount").textContent = translations[language].count(visible);
  document.getElementById("emptyState").hidden = visible !== 0;
}

document.getElementById("languageToggle").addEventListener("click", () => setLanguage(language === "de" ? "en" : "de"));
searchInput.addEventListener("input", updateCards);
document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item === button));
    updateCards();
  });
});
document.querySelectorAll("[data-open-game]").forEach(button => {
  button.addEventListener("click", () => {
    if (window.arcadiaStopRoad) window.arcadiaStopRoad();
    document.querySelectorAll(".play-section").forEach(panel => { if (panel.id !== "snakeGame") panel.hidden = true; });
    const section = document.getElementById("snakeGame");
    section.hidden = false;
    section.scrollIntoView({ behavior: "smooth", block: "start" });
    drawSnake();
  });
});
document.getElementById("closeSnake").addEventListener("click", () => {
  stopSnakeTimer();
  snakeState = "ready";
  document.getElementById("snakeGame").hidden = true;
  renderSnakeStatus();
});
document.querySelectorAll("[data-coming]").forEach(button => {
  button.addEventListener("click", () => {
    toast.textContent = translations[language].coming;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 2300);
  });
});
document.getElementById("year").textContent = new Date().getFullYear();



// --- Snake ---
const snakeCanvas = document.getElementById("snakeCanvas");
const snakeCtx = snakeCanvas.getContext("2d");
const GRID = 30;
const CELL = snakeCanvas.width / GRID;
const directions = {
  up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
  left: { x: -1, y: 0 }, right: { x: 1, y: 0 }
};
let snake = [];
let snakeDirection = directions.right;
let nextSnakeDirection = directions.right;
let snakeFood = { x: 18, y: 15 };
let snakeScore = 0;
let snakeBest = 0;
let snakeState = "ready";
let snakeTimer = null;

try { snakeBest = Number(localStorage.getItem("arcadia-snake-best") || 0); } catch (_) {}

function tr(key) { return translations[language][key]; }
function renderSnakeStatus() {
  const labels = {
    ready: "statusReady", running: "statusRunning",
    paused: "statusPaused", over: "statusOver"
  };
  document.getElementById("snakeStatus").textContent = tr(labels[snakeState]);
  document.getElementById("snakeScore").textContent = snakeScore;
  document.getElementById("snakeBest").textContent = snakeBest;
  document.getElementById("snakeStart").textContent = snakeState === "paused" ? (language === "de" ? "Weiter" : "Resume") : tr("startGame");
}
function resetSnake() {
  snake = [{ x: 8, y: 15 }, { x: 7, y: 15 }, { x: 6, y: 15 }];
  snakeDirection = directions.right;
  nextSnakeDirection = directions.right;
  snakeScore = 0;
  placeSnakeFood();
  snakeState = "ready";
  renderSnakeStatus();
  drawSnake();
}
function placeSnakeFood() {
  do {
    snakeFood = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
  } while (snake.some(part => part.x === snakeFood.x && part.y === snakeFood.y));
}
function drawSnake() {
  if (!snakeCtx) return;
  snakeCtx.fillStyle = "#11150f";
  snakeCtx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);
  snakeCtx.strokeStyle = "rgba(201,230,163,.055)";
  snakeCtx.lineWidth = 1;
  for (let i = 0; i <= GRID; i++) {
    const p = i * CELL;
    snakeCtx.beginPath(); snakeCtx.moveTo(p, 0); snakeCtx.lineTo(p, snakeCanvas.height); snakeCtx.stroke();
    snakeCtx.beginPath(); snakeCtx.moveTo(0, p); snakeCtx.lineTo(snakeCanvas.width, p); snakeCtx.stroke();
  }
  snakeCtx.fillStyle = "#e6a16c";
  snakeCtx.beginPath();
  snakeCtx.arc((snakeFood.x + .5) * CELL, (snakeFood.y + .5) * CELL, CELL * .34, 0, Math.PI * 2);
  snakeCtx.fill();
  snake.forEach((part, index) => {
    snakeCtx.fillStyle = index === 0 ? "#e1f4c8" : "#a8ce80";
    const inset = index === 0 ? 2 : 3;
    snakeCtx.beginPath();
    snakeCtx.roundRect(part.x * CELL + inset, part.y * CELL + inset, CELL - inset * 2, CELL - inset * 2, 5);
    snakeCtx.fill();
  });
  if (snakeState === "ready" || snakeState === "paused" || snakeState === "over") {
    snakeCtx.fillStyle = "rgba(10,12,9,.62)";
    snakeCtx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);
    snakeCtx.fillStyle = "#f0f1eb";
    snakeCtx.textAlign = "center";
    snakeCtx.font = "600 27px system-ui, sans-serif";
    const message = snakeState === "over" ? (language === "de" ? "Spiel vorbei" : "Game over") :
      snakeState === "paused" ? (language === "de" ? "Pausiert" : "Paused") :
      (language === "de" ? "Bereit?" : "Ready?");
    snakeCtx.fillText(message, snakeCanvas.width / 2, snakeCanvas.height / 2);
    snakeCtx.font = "14px system-ui, sans-serif";
    snakeCtx.fillStyle = "#c0c6b8";
    snakeCtx.fillText(language === "de" ? "Drücke Starten zum Spielen" : "Press Start to play", snakeCanvas.width / 2, snakeCanvas.height / 2 + 30);
  }
}
function stopSnakeTimer() {
  if (snakeTimer !== null) window.clearInterval(snakeTimer);
  snakeTimer = null;
}
function startSnake() {
  if (snakeState === "running") return;
  if (snakeState === "ready" || snakeState === "over") resetSnake();
  snakeState = "running";
  renderSnakeStatus();
  drawSnake();
  stopSnakeTimer();
  snakeTimer = window.setInterval(stepSnake, 115);
}
function pauseSnake() {
  if (snakeState !== "running") return;
  stopSnakeTimer();
  snakeState = "paused";
  renderSnakeStatus();
  drawSnake();
}
function endSnake() {
  stopSnakeTimer();
  snakeState = "over";
  renderSnakeStatus();
  drawSnake();
}
window.arcadiaStopSnake = () => {
  stopSnakeTimer();
  if (snakeState === "running") snakeState = "paused";
  renderSnakeStatus();
  drawSnake();
};
function setSnakeDirection(direction) {
  const chosen = directions[direction];
  if (!chosen || snakeState !== "running") return;
  if (chosen.x === -snakeDirection.x && chosen.y === -snakeDirection.y) return;
  nextSnakeDirection = chosen;
}
function stepSnake() {
  snakeDirection = nextSnakeDirection;
  const head = { x: snake[0].x + snakeDirection.x, y: snake[0].y + snakeDirection.y };
  const eating = head.x === snakeFood.x && head.y === snakeFood.y;
  const bodyToCheck = eating ? snake : snake.slice(0, -1);
  if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID ||
      bodyToCheck.some(part => part.x === head.x && part.y === head.y)) {
    endSnake();
    return;
  }
  snake.unshift(head);
  if (eating) {
    snakeScore += 10;
    if (snakeScore > snakeBest) {
      snakeBest = snakeScore;
      try { localStorage.setItem("arcadia-snake-best", String(snakeBest)); } catch (_) {}
    }
    placeSnakeFood();
    renderSnakeStatus();
  } else {
    snake.pop();
  }
  drawSnake();
}
document.getElementById("snakeStart").addEventListener("click", startSnake);
document.getElementById("snakePause").addEventListener("click", pauseSnake);
document.getElementById("snakeRestart").addEventListener("click", () => { resetSnake(); startSnake(); });
document.querySelectorAll("[data-dir]").forEach(button => {
  button.addEventListener("click", () => setSnakeDirection(button.dataset.dir));
});
document.addEventListener("keydown", event => {
  if (document.getElementById("snakeGame").hidden) return;
  const keyMap = {
    ArrowUp: "up", w: "up", W: "up",
    ArrowDown: "down", s: "down", S: "down",
    ArrowLeft: "left", a: "left", A: "left",
    ArrowRight: "right", d: "right", D: "right"
  };
  const direction = keyMap[event.key];
  if (direction) {
    event.preventDefault();
    setSnakeDirection(direction);
  } else if (event.code === "Space" && snakeState !== "over") {
    event.preventDefault();
    snakeState === "running" ? pauseSnake() : startSnake();
  }
});
resetSnake();
setLanguage("de");

(() => {
  const canvas = document.getElementById("roadCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const COLS = 13;
  const ROWS = 13;
  const TILE = 40;
  const ROAD_COLORS = ["#e6a35c", "#8db4d8", "#cb8c9c", "#d5d16f"];
  let lanes = new Map();
  let playerX = 6;
  let playerDepth = 0;
  let furthest = 0;
  let score = 0;
  let best = 0;
  let state = "ready";
  let frame = 0;
  let lastTime = 0;
  let lastMove = 0;

  try { best = Number(localStorage.getItem("arcadia-roadhopper-best") || 0); } catch (_) {}

  const text = {
    de: { ready: "Bereit", running: "Läuft", paused: "Pausiert", over: "Spiel vorbei", start: "Starten", resume: "Weiter", score: "Punkte", best: "Rekord", startHint: "Drücke Starten zum Spielen", overHint: "Noch einmal versuchen?" },
    en: { ready: "Ready", running: "Playing", paused: "Paused", over: "Game over", start: "Start", resume: "Resume", score: "Score", best: "Best", startHint: "Press Start to play", overHint: "Try again?" }
  };
  const language = () => document.documentElement.lang === "en" ? "en" : "de";
  const t = key => text[language()][key];

  function cameraStart() { return Math.max(0, playerDepth - 5); }
  function screenRow(depth) { return ROWS - 1 - (depth - cameraStart()); }

  function laneAt(depth) {
    if (lanes.has(depth)) return lanes.get(depth);
    const previous = depth > 0 ? laneAt(depth - 1) : { type: "grass" };
    const previousTwo = depth > 1 ? laneAt(depth - 2) : { type: "grass" };
    let type = "grass";
    if (depth >= 3) {
      const roll = Math.random();
      if (previous.type === "water" && previousTwo.type === "water") type = "grass";
      else if (roll < 0.23) type = "grass";
      else if (roll < 0.67) type = "road";
      else type = "water";
      if (previous.type === "road" && previousTwo.type === "road" && Math.random() < 0.55) type = "grass";
    }
    const direction = depth % 2 === 0 ? 1 : -1;
    const difficulty = Math.min(0.65, Math.floor(depth / 12) * 0.1);
    const lane = { depth, type, direction, speed: type === "water" ? 0.55 + Math.random() * 0.22 + difficulty : 1.0 + Math.random() * 0.65 + difficulty, objects: [] };
    if (type === "road") {
      const count = Math.random() < 0.55 ? 2 : 3;
      for (let i = 0; i < count; i++) {
        const length = Math.random() < 0.35 ? 1.65 : 1.2;
        lane.objects.push({ x: i * (COLS / count) + Math.random() * 1.2, length, color: ROAD_COLORS[Math.floor(Math.random() * ROAD_COLORS.length)] });
      }
    } else if (type === "water") {
      const count = 2;
      for (let i = 0; i < count; i++) {
        const length = 2.4 + Math.random() * 1.15;
        lane.objects.push({ x: i * (COLS / count) + Math.random() * 1.1, length });
      }
    }
    lanes.set(depth, lane);
    return lane;
  }

  function eachWrappedObject(object, callback) {
    for (const offset of [-COLS, 0, COLS]) callback(object.x + offset);
  }

  function logAt(x, lane) {
    return lane.objects.find(object => {
      let found = false;
      eachWrappedObject(object, start => {
        if (x + 0.78 > start + 0.04 && x + 0.22 < start + object.length - 0.04) found = true;
      });
      return found;
    });
  }

  function vehicleAt(x, lane) {
    return lane.objects.some(object => {
      let found = false;
      eachWrappedObject(object, start => {
        if (x + 0.78 > start + 0.08 && x + 0.22 < start + object.length - 0.08) found = true;
      });
      return found;
    });
  }

  function reset() {
    lanes = new Map();
    playerX = 6;
    playerDepth = 0;
    furthest = 0;
    score = 0;
    state = "ready";
    for (let depth = 0; depth < 22; depth++) laneAt(depth);
    updateStatus();
    draw();
  }

  function updateStatus() {
    document.getElementById("roadScore").textContent = String(score);
    document.getElementById("roadBest").textContent = String(best);
    document.getElementById("roadStatus").textContent = t(state);
    document.getElementById("roadStart").textContent = state === "paused" ? t("resume") : t("start");
  }

  function roundedRect(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  }

  function drawGrass(y, depth) {
    ctx.fillStyle = depth % 2 ? "#294832" : "#2d5037";
    ctx.fillRect(0, y, canvas.width, TILE);
    for (let x = 0; x < COLS; x++) {
      const seed = Math.abs(Math.sin((depth + 1) * 91 + x * 37) * 10000) % 1;
      if (seed > 0.64) {
        ctx.fillStyle = "rgba(201,230,163,.16)";
        ctx.fillRect(x * TILE + 8 + seed * 12, y + 9 + seed * 18, 3, 5);
      }
    }
  }

  function drawLane(lane, screenY) {
    const y = screenY * TILE;
    if (lane.type === "grass") {
      drawGrass(y, lane.depth);
      return;
    }
    if (lane.type === "road") {
      ctx.fillStyle = "#45494b";
      ctx.fillRect(0, y, canvas.width, TILE);
      ctx.fillStyle = "#d9d4ad";
      ctx.fillRect(0, y + 2, canvas.width, 2);
      ctx.fillRect(0, y + TILE - 4, canvas.width, 2);
      ctx.fillStyle = "rgba(255,255,255,.52)";
      for (let x = 0; x < COLS; x += 2) ctx.fillRect(x * TILE + 8, y + TILE / 2 - 1, 21, 2);
      lane.objects.forEach(object => eachWrappedObject(object, x => {
        if (x > COLS || x + object.length < 0) return;
        const left = x * TILE;
        const width = object.length * TILE;
        ctx.fillStyle = "#25292b";
        roundedRect(left + 2, y + 10, width, 22, 6);
        ctx.fillStyle = object.color;
        roundedRect(left + 1, y + 8, width, 21, 6);
        ctx.fillStyle = "rgba(255,255,255,.68)";
        roundedRect(left + width * 0.25, y + 11, width * 0.45, 6, 2);
        ctx.fillStyle = "#202326";
        ctx.fillRect(left + width * 0.18, y + 5, 7, 5);
        ctx.fillRect(left + width * 0.72, y + 5, 7, 5);
        ctx.fillRect(left + width * 0.18, y + 29, 7, 5);
        ctx.fillRect(left + width * 0.72, y + 29, 7, 5);
      }));
      return;
    }
    ctx.fillStyle = "#246078";
    ctx.fillRect(0, y, canvas.width, TILE);
    ctx.strokeStyle = "rgba(190,229,236,.16)";
    ctx.lineWidth = 1;
    for (let x = 0; x < COLS; x += 2) {
      ctx.beginPath();
      ctx.moveTo(x * TILE + 7, y + 10 + (lane.depth % 3) * 3);
      ctx.lineTo(x * TILE + 22, y + 10 + (lane.depth % 3) * 3);
      ctx.stroke();
    }
    lane.objects.forEach(object => eachWrappedObject(object, x => {
      if (x > COLS || x + object.length < 0) return;
      const left = x * TILE;
      const width = object.length * TILE;
      ctx.fillStyle = "#805636";
      roundedRect(left, y + 7, width, 27, 8);
      ctx.fillStyle = "#a97849";
      ctx.fillRect(left + 8, y + 10, Math.max(8, width - 16), 3);
      ctx.strokeStyle = "rgba(52,34,21,.5)";
      ctx.beginPath();
      ctx.moveTo(left + 13, y + 15);
      ctx.lineTo(left + 13, y + 29);
      ctx.moveTo(left + width - 13, y + 15);
      ctx.lineTo(left + width - 13, y + 29);
      ctx.stroke();
    }));
  }

  function drawPlayer() {
    const y = screenRow(playerDepth) * TILE;
    const centerX = playerX * TILE + TILE / 2;
    ctx.fillStyle = "rgba(0,0,0,.24)";
    ctx.beginPath();
    ctx.ellipse(centerX, y + 31, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e9e3cb";
    roundedRect(centerX - 11, y + 8, 22, 23, 8);
    ctx.fillStyle = "#d98d51";
    roundedRect(centerX - 9, y + 25, 7, 5, 2);
    roundedRect(centerX + 2, y + 25, 7, 5, 2);
    ctx.fillStyle = "#252a22";
    ctx.beginPath();
    ctx.arc(centerX + 4, y + 16, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d98d51";
    ctx.beginPath();
    ctx.moveTo(centerX + 10, y + 20);
    ctx.lineTo(centerX + 17, y + 23);
    ctx.lineTo(centerX + 10, y + 25);
    ctx.fill();
  }

  function drawOverlay(title, subtitle) {
    ctx.fillStyle = "rgba(10,14,11,.62)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f0f1eb";
    ctx.font = "700 29px system-ui, sans-serif";
    ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 8);
    ctx.fillStyle = "#d4ddce";
    ctx.font = "14px system-ui, sans-serif";
    ctx.fillText(subtitle, canvas.width / 2, canvas.height / 2 + 22);
  }

  function draw() {
    ctx.fillStyle = "#233e2e";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const top = cameraStart();
    for (let screenY = 0; screenY < ROWS; screenY++) {
      const depth = top + (ROWS - 1 - screenY);
      drawLane(laneAt(depth), screenY);
    }
    drawPlayer();
    if (state === "ready") drawOverlay("Road Hopper", t("startHint"));
    if (state === "paused") drawOverlay(t("paused"), t("startHint"));
    if (state === "over") drawOverlay(t("over"), t("overHint"));
  }

  function finish() {
    if (state !== "running") return;
    state = "over";
    cancelAnimationFrame(frame);
    updateStatus();
    draw();
  }

  function checkPlayerLane() {
    const lane = laneAt(playerDepth);
    if (lane.type === "road" && vehicleAt(playerX, lane)) {
      finish();
      return false;
    }
    if (lane.type === "water" && !logAt(playerX, lane)) {
      finish();
      return false;
    }
    return true;
  }

  function move(direction) {
    if (state !== "running") return;
    const now = performance.now();
    if (now - lastMove < 85) return;
    lastMove = now;
    if (direction === "left") playerX = Math.max(0, playerX - 1);
    if (direction === "right") playerX = Math.min(COLS - 1, playerX + 1);
    if (direction === "up") playerDepth += 1;
    if (direction === "down") playerDepth = Math.max(0, playerDepth - 1);
    laneAt(playerDepth);
    if (playerDepth > furthest) {
      furthest = playerDepth;
      score = furthest;
      if (score > best) {
        best = score;
        try { localStorage.setItem("arcadia-roadhopper-best", String(best)); } catch (_) {}
      }
      updateStatus();
    }
    checkPlayerLane();
    draw();
  }

  function update(delta) {
    const top = cameraStart();
    for (let depth = top; depth < top + ROWS; depth++) {
      const lane = laneAt(depth);
      if (lane.type === "grass") continue;
      for (const object of lane.objects) {
        object.x += lane.direction * lane.speed * delta;
        if (lane.direction > 0 && object.x > COLS + 0.2) object.x = -object.length - 0.2;
        if (lane.direction < 0 && object.x + object.length < -0.2) object.x = COLS + 0.2;
      }
    }

    const playerLane = laneAt(playerDepth);
    if (playerLane.type === "water") {
      playerX += playerLane.direction * playerLane.speed * delta;
      if (playerX < -0.35 || playerX > COLS - 0.65 || !logAt(playerX, playerLane)) { finish(); return; }
    }
    if (!checkPlayerLane()) return;
  }

  function loop(timestamp) {
    if (state !== "running") return;
    const delta = lastTime ? Math.min(0.045, (timestamp - lastTime) / 1000) : 0;
    lastTime = timestamp;
    update(delta);
    draw();
    if (state === "running") frame = requestAnimationFrame(loop);
  }

  function start() {
    if (state === "over" || state === "ready") reset();
    state = "running";
    lastTime = 0;
    updateStatus();
    frame = requestAnimationFrame(loop);
  }

  function pause() {
    if (state !== "running") return;
    cancelAnimationFrame(frame);
    state = "paused";
    updateStatus();
    draw();
  }

  window.arcadiaStopRoad = () => {
    if (state === "running") pause();
  };

  document.querySelectorAll("[data-open-road]").forEach(button => {
    button.addEventListener("click", () => {
      if (window.arcadiaStopSnake) window.arcadiaStopSnake();
      const snakeSection = document.getElementById("snakeGame");
      if (snakeSection) snakeSection.hidden = true;
      const section = document.getElementById("roadGame");
      section.hidden = false;
      section.scrollIntoView({ behavior: "smooth", block: "start" });
      draw();
    });
  });

  document.getElementById("closeRoad").addEventListener("click", () => {
    window.arcadiaStopRoad();
    document.getElementById("roadGame").hidden = true;
  });
  document.getElementById("roadStart").addEventListener("click", start);
  document.getElementById("roadPause").addEventListener("click", pause);
  document.getElementById("roadRestart").addEventListener("click", () => {
    reset();
    start();
  });
  document.querySelectorAll("[data-road-dir]").forEach(button => {
    button.addEventListener("click", () => move(button.dataset.roadDir));
  });
  document.addEventListener("keydown", event => {
    if (document.getElementById("roadGame").hidden) return;
    const keys = {
      ArrowUp: "up", w: "up", W: "up",
      ArrowDown: "down", s: "down", S: "down",
      ArrowLeft: "left", a: "left", A: "left",
      ArrowRight: "right", d: "right", D: "right"
    };
    const direction = keys[event.key];
    if (direction) {
      event.preventDefault();
      move(direction);
    } else if (event.code === "Space" && state !== "over") {
      event.preventDefault();
      state === "running" ? pause() : start();
    }
  });
  document.getElementById("languageToggle").addEventListener("click", updateStatus);
  reset();
})();
