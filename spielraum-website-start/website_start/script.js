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
