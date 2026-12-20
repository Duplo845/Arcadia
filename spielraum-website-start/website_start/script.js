const translations = {
  de: {
    navLibrary: "Bibliothek", navAbout: "Info", eyebrow: "DEINE SAMMLUNG",
    heroTitle: "Kleine Spiele. Große Pausen.", heroCopy: "Finde etwas zum Spielen – einfach auswählen und loslegen.",
    browseButton: "Bibliothek ansehen", collectionLabel: "DIE SAMMLUNG", libraryTitle: "Bibliothek",
    filterAll: "Alle", filterArcade: "Arcade", filterPuzzle: "Denken",
    searchPlaceholder: "Spiele durchsuchen…", tagClassic: "Klassiker", tagThinking: "Denken",
    snakeDescription: "Sammle Punkte und pass auf, dass du dich nicht selbst erwischst.",
    "2048Description": "Kombiniere gleiche Zahlen und erreiche den Zielwert.",
    play2048: "2048 spielen", playPong: "Pong spielen", "2048Controls": "Steuerung: Pfeiltasten oder WASD. Auf Touch-Geräten wischen.",
    pongControls: "Steuerung: W/S oder ↑/↓. Du spielst links gegen den Computer. Auf Touch-Geräten das Feld berühren und ziehen.", pongScoreLabel: "Du", pongOpponent: "Computer", statusWon: "Gewonnen", statusLost: "Verloren", statusWin: "Sieg!", statusLose: "Niederlage",
    pongDescription: "Ein einfaches Duell mit Ball und zwei Schlägern.",
    roadDescription: "Überquere Straßen und Flüsse, weiche dem Verkehr aus und komm so weit wie möglich.",
    fullscreen: "Vollbild", exitFullscreen: "Vollbild verlassen", difficultyLabel: "Schwierigkeit",
    openGame: "Spiel öffnen", playRoad: "Spielen", roadNowPlaying: "ARCADIA ORIGINAL", roadClose: "Schließen ×", roadScoreLabel: "Punkte", roadBestLabel: "Rekord", roadStatusLabel: "Status", roadStart: "Starten", roadPause: "Pause", roadRestart: "Neu starten", roadControlsHint: "Steuerung: Pfeiltasten oder WASD. Auf dem Handy die Richtungstasten verwenden.", playSnake: "Snake spielen", nowPlaying: "JETZT SPIELEN", closeGame: "Schließen ×", scoreLabel: "Punkte", bestLabel: "Bestleistung", gameStatus: "Status", startGame: "Starten", pauseGame: "Pause", restartGame: "Neu starten", controlsHint: "Steuerung: Pfeiltasten oder WASD. Auf dem Handy die Richtungstasten verwenden.", statusReady: "Bereit", statusRunning: "Läuft", statusPaused: "Pausiert", statusOver: "Spiel vorbei", emptyState: "Keine passenden Einträge gefunden.",
    noteTitle: "Ein Ort für kurze Pausen.", noteCopy: "Die Sammlung wächst Schritt für Schritt. Weitere Spiele und Funktionen können später ergänzt werden.",
    footerText: "Mit Sorgfalt gestaltet.", count: n => `${n} Einträge`, coming: "Dieses Spiel bauen wir als Nächstes ein.",
    leaderboardTitle: "Bestenliste", leaderboardEmpty: "Noch keine Einträge.", leaderboardLoading: "Bestenliste wird geladen …", leaderboardError: "Bestenliste konnte nicht geladen werden.", leaderboardLogin: "Melde dich an, um Highscores zu speichern.", leaderboardSaved: "Highscore gespeichert."
  },
  en: {
    navLibrary: "Library", navAbout: "About", eyebrow: "YOUR COLLECTION",
    heroTitle: "Small games. Big breaks.", heroCopy: "Find something to play — choose a game and get started.",
    browseButton: "Explore library", collectionLabel: "THE COLLECTION", libraryTitle: "Library",
    filterAll: "All", filterArcade: "Arcade", filterPuzzle: "Puzzles",
    searchPlaceholder: "Search games…", tagClassic: "Classic", tagThinking: "Puzzle",
    snakeDescription: "Collect points and be careful not to run into yourself.",
    "2048Description": "Combine matching numbers and reach the target value.",
    play2048: "Play 2048", playPong: "Play Pong", "2048Controls": "Controls: Arrow keys or WASD. Swipe on touch devices.",
    pongControls: "Controls: W/S or ↑/↓. You play on the left against the computer. Touch and drag on the field on touch devices.", pongScoreLabel: "You", pongOpponent: "CPU", statusWon: "Won", statusLost: "Lost", statusWin: "You win!", statusLose: "You lose",
    pongDescription: "A simple duel with a ball and two paddles.",
    roadDescription: "Cross roads and rivers, dodge traffic and see how far you can get.",
    fullscreen: "Fullscreen", exitFullscreen: "Exit fullscreen", difficultyLabel: "Difficulty",
    openGame: "Open game", playRoad: "Play", roadNowPlaying: "AN ARCADIA ORIGINAL", roadClose: "Close ×", roadScoreLabel: "Score", roadBestLabel: "Best", roadStatusLabel: "Status", roadStart: "Start", roadPause: "Pause", roadRestart: "Restart", roadControlsHint: "Controls: Arrow keys or WASD. On mobile, use the direction buttons.", playSnake: "Play Snake", nowPlaying: "NOW PLAYING", closeGame: "Close ×", scoreLabel: "Score", bestLabel: "Best score", gameStatus: "Status", startGame: "Start", pauseGame: "Pause", restartGame: "Restart", controlsHint: "Controls: Arrow keys or WASD. On mobile, use the direction buttons.", statusReady: "Ready", statusRunning: "Playing", statusPaused: "Paused", statusOver: "Game over", emptyState: "No matching entries found.",
    noteTitle: "A place for short breaks.", noteCopy: "The collection will grow step by step. More games and features can be added later.",
    footerText: "Made with care.", count: n => `${n} entries`, coming: "We’ll add this game next.",
    leaderboardTitle: "Leaderboard", leaderboardEmpty: "No scores yet.", leaderboardLoading: "Loading leaderboard …", leaderboardError: "Could not load leaderboard.", leaderboardLogin: "Log in to save high scores.", leaderboardSaved: "High score saved."
  }
};

let language = "de";
let activeFilter = "all";
const cards = [...document.querySelectorAll(".game-card")];
const searchInput = document.getElementById("searchInput");

const toast = document.getElementById("toast");

let immersiveScrollY = 0;
function syncImmersiveBody() {
  const active = ["snakeGame", "roadGame"].some(id => {
    const section = document.getElementById(id);
    return section && (section.classList.contains("game-fullscreen") || document.fullscreenElement === section);
  });
  const body = document.body;
  if (active && !body.classList.contains("game-immersive")) {
    immersiveScrollY = window.scrollY || 0;
    body.style.top = `-${immersiveScrollY}px`;
    body.classList.add("game-immersive");
  } else if (!active && body.classList.contains("game-immersive")) {
    body.classList.remove("game-immersive");
    body.style.top = "";
    window.scrollTo(0, immersiveScrollY);
  }
}

function setupGameFullscreen(sectionId, buttonId) {
  const section = document.getElementById(sectionId);
  const button = document.getElementById(buttonId);
  const refresh = () => {
    const active = section.classList.contains("game-fullscreen") || document.fullscreenElement === section;
    button.textContent = active ? translations[language].exitFullscreen : translations[language].fullscreen;
    button.setAttribute("aria-pressed", String(active));
    syncImmersiveBody();
  };
  button.addEventListener("click", async () => {
    const active = section.classList.contains("game-fullscreen") || document.fullscreenElement === section;
    if (active) {
      section.classList.remove("game-fullscreen");
      if (document.fullscreenElement === section && document.exitFullscreen) {
        try { await document.exitFullscreen(); } catch (_) {}
      }
    } else {
      if (section.requestFullscreen) {
        try { await section.requestFullscreen(); } catch (_) {}
      }
      section.classList.add("game-fullscreen");
    }
    refresh();
  });
  document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement !== section) section.classList.remove("game-fullscreen");
    refresh();
  });
  refresh();
  return async () => {
    section.classList.remove("game-fullscreen");
    if (document.fullscreenElement === section && document.exitFullscreen) {
      try { await document.exitFullscreen(); } catch (_) {}
    }
    refresh();
  };
}

const exitSnakeFullscreen = setupGameFullscreen("snakeGame", "snakeFullscreen");
const exitRoadFullscreen = setupGameFullscreen("roadGame", "roadFullscreen");

function bindSwipeControls(canvas, onDirection, onTap = null) {
  if (!canvas) return;
  let startPoint = null;
  canvas.style.touchAction = "none";
  canvas.style.userSelect = "none";
  canvas.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    startPoint = { x: event.clientX, y: event.clientY, id: event.pointerId };
    try { canvas.setPointerCapture(event.pointerId); } catch (_) {}
  }, { passive: false });
  canvas.addEventListener("pointerup", event => {
    if (!startPoint || event.pointerId !== startPoint.id) return;
    event.preventDefault();
    const dx = event.clientX - startPoint.x;
    const dy = event.clientY - startPoint.y;
    startPoint = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) {
      if (onTap) onTap();
      return;
    }
    if (Math.abs(dx) > Math.abs(dy)) onDirection(dx > 0 ? "right" : "left");
    else onDirection(dy > 0 ? "down" : "up");
  }, { passive: false });
  canvas.addEventListener("pointercancel", () => { startPoint = null; });
  canvas.addEventListener("contextmenu", event => event.preventDefault());
}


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
  document.querySelectorAll(".fullscreen-action").forEach(button => {
    const active = button.getAttribute("aria-pressed") === "true";
    button.textContent = active ? translations[language].exitFullscreen : translations[language].fullscreen;
  });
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
    if(window.ArcadiaScores){
      window.ArcadiaScores.load(document.getElementById("snakeLeaderboards"));
      window.ArcadiaScores.refreshPersonalScores();
    }
  });
});
document.getElementById("closeSnake").addEventListener("click", async () => {
  stopSnakeTimer();
  snakeState = "ready";
  await exitSnakeFullscreen();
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
let snakeDifficulty = "medium";
const snakeBestKey = () => "arcadia-best-snake-"+snakeDifficulty;
function loadSnakeBest() {
  try {
    let saved=localStorage.getItem(snakeBestKey());
    if(!saved&&snakeDifficulty==="medium"){
      saved=localStorage.getItem("arcadia-snake-best-v2");
      if(saved!==null)localStorage.setItem(snakeBestKey(),saved);
    }
    return Number(saved)||0;
  } catch (_) { return 0; }
}
let snake = [];
let snakeDirection = directions.right;
let nextSnakeDirection = directions.right;
let snakeFood = { x: 18, y: 15 };
let snakeScore = 0;
let snakeBest = 0;
let snakeState = "ready";
let snakeTimer = null;

snakeBest = loadSnakeBest();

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
  snakeBest = loadSnakeBest();
  placeSnakeFood();
  snakeState = "ready";
  renderSnakeStatus();
  drawSnake();
}
function applySnakePersonalScores(scores) {
  if(!scores || typeof scores!=="object")return;
  snakeBest=Number(scores["snake-"+snakeDifficulty])||0;
  try { if(snakeBest>0)localStorage.setItem(snakeBestKey(),String(snakeBest)); else localStorage.removeItem(snakeBestKey()); } catch (_) {}
  renderSnakeStatus();
}
function setSnakeDifficulty(level) {
  if(!["easy","medium","hard"].includes(level)||level===snakeDifficulty)return;
  stopSnakeTimer();snakeDifficulty=level;
  document.querySelectorAll("[data-snake-difficulty]").forEach(button=>{
    const active=button.dataset.snakeDifficulty===level;
    button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));
  });
  resetSnake();
  const scores=window.ArcadiaScores&&window.ArcadiaScores.getPersonalScores();
  if(scores)applySnakePersonalScores(scores);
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
  snakeTimer = window.setInterval(stepSnake, snakeDifficulty==="easy"?145:snakeDifficulty==="hard"?85:115);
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
  if (snakeScore > 0 && window.ArcadiaScores) {
    window.ArcadiaScores.submit("snake-"+snakeDifficulty, snakeScore);
  }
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
    snakeScore += 1;
    if (snakeScore > snakeBest) {
      snakeBest = snakeScore;
      try { localStorage.setItem(snakeBestKey(), String(snakeBest)); } catch (_) {}
    }
    placeSnakeFood();
    renderSnakeStatus();
  } else {
    snake.pop();
  }
  drawSnake();
}
document.querySelectorAll("[data-snake-difficulty]").forEach(button=>button.addEventListener("click",()=>setSnakeDifficulty(button.dataset.snakeDifficulty)));
window.addEventListener("arcadia:personal-scores-updated",event=>applySnakePersonalScores(event.detail&&event.detail.scores));
document.getElementById("snakeStart").addEventListener("click", startSnake);
document.getElementById("snakePause").addEventListener("click", pauseSnake);
document.getElementById("snakeRestart").addEventListener("click", () => { resetSnake(); startSnake(); });
document.querySelectorAll("[data-dir]").forEach(button => {
  button.addEventListener("click", () => setSnakeDirection(button.dataset.dir));
});
bindSwipeControls(snakeCanvas, setSnakeDirection);
document.addEventListener("keydown", event => {
  if (document.getElementById("snakeGame").hidden) return;
  if(event.target&&event.target.closest&&event.target.closest("input,textarea,select,[contenteditable='true']"))return;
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
  let roadDifficulty = "medium";
  const roadBestKey = () => "arcadia-best-road-hopper-"+roadDifficulty;
  let state = "ready";
  let frame = 0;
  let lastTime = 0;
  let lastMove = 0;
  let deathAnimation = null;
  let gameTime = 0;
  let cameraY = 0;
  let cameraTarget = 0;
  let visualOffsetX = 0;
  let moveAnimation = { fromX: 6, toX: 6, fromDepth: 0, toDepth: 0, started: 0, duration: 245 };
  let particles = [];
  let audioContext = null;
  let soundEnabled = true;

  try { best = Number(localStorage.getItem(roadBestKey()) || (roadDifficulty==="medium"?localStorage.getItem("arcadia-roadhopper-best"):0) || 0); } catch (_) {}

  const text = {
    de: { ready: "Bereit", running: "Läuft", paused: "Pausiert", dying: "Autsch!", over: "Spiel vorbei", start: "Starten", resume: "Weiter", score: "Punkte", best: "Rekord", startHint: "Drücke Starten zum Spielen", overHint: "Noch einmal versuchen?" },
    en: { ready: "Ready", running: "Playing", paused: "Paused", dying: "Ouch!", over: "Game over", start: "Start", resume: "Resume", score: "Score", best: "Best", startHint: "Press Start to play", overHint: "Try again?" }
  };
  const language = () => document.documentElement.lang === "en" ? "en" : "de";
  const t = key => text[language()][key];

  function updateSoundButton() {
    const button = document.getElementById("roadSoundToggle");
    if (!button) return;
    button.textContent = soundEnabled
      ? (language() === "de" ? "Ton: An" : "Sound: On")
      : (language() === "de" ? "Ton: Aus" : "Sound: Off");
    button.setAttribute("aria-pressed", String(soundEnabled));
  }

  function playSfx(kind) {
    if (!soundEnabled) return;
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioContext) audioContext = new AudioCtor();
      if (audioContext.state === "suspended") audioContext.resume();
      const now = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const presets = {
        hop: { start: 560, end: 760, duration: 0.095, volume: 0.055, type: "sine" },
        start: { start: 430, end: 660, duration: 0.16, volume: 0.045, type: "triangle" },
        crash: { start: 190, end: 58, duration: 0.28, volume: 0.085, type: "sawtooth" },
        water: { start: 520, end: 280, duration: 0.19, volume: 0.045, type: "sine" },
        splash: { start: 820, end: 185, duration: 0.34, volume: 0.075, type: "sine" },
        impact: { start: 165, end: 62, duration: 0.32, volume: 0.085, type: "triangle" },
        bump: { start: 310, end: 105, duration: 0.22, volume: 0.075, type: "triangle" },
        sideHit: { start: 125, end: 48, duration: 0.46, volume: 0.095, type: "sawtooth" }
      };
      const sound = presets[kind] || presets.hop;
      oscillator.type = sound.type;
      oscillator.frequency.setValueAtTime(sound.start, now);
      oscillator.frequency.exponentialRampToValueAtTime(sound.end, now + sound.duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(sound.volume, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + sound.duration);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + sound.duration + 0.02);
    } catch (_) {
      // Audio remains optional; gameplay must work if Web Audio is unavailable.
    }
  }

  function cameraStart() { return cameraY; }
  function screenRow(depth) { return ROWS - 1 - (depth - cameraStart()); }

  function playerVisual() {
    const animation = moveAnimation;
    const raw = animation.started ? Math.min(1, Math.max(0, (performance.now() - animation.started) / animation.duration)) : 1;
    const eased = 1 - Math.pow(1 - raw, 2);
    return {
      x: animation.fromX + (animation.toX - animation.fromX) * eased + visualOffsetX,
      depth: animation.fromDepth + (animation.toDepth - animation.fromDepth) * eased,
      hop: Math.sin(raw * Math.PI),
      progress: raw
    };
  }

  function addHopParticles(x, depth) {
    const originX = x * TILE + TILE / 2;
    const originY = screenRow(depth) * TILE + TILE * 0.78;
    for (let i = 0; i < 5; i++) {
      particles.push({
        x: originX + (Math.random() - 0.5) * 13,
        y: originY + (Math.random() - 0.5) * 5,
        vx: (Math.random() - 0.5) * 30,
        vy: -12 - Math.random() * 22,
        age: 0,
        life: 0.28 + Math.random() * 0.12
      });
    }
  }

  function updateParticles(delta) {
    particles = particles.filter(particle => {
      particle.age += delta;
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.vy += 58 * delta;
      return particle.age < particle.life;
    });
  }

  function drawParticles() {
    particles.forEach(particle => {
      const alpha = Math.max(0, 1 - particle.age / particle.life);
      ctx.globalAlpha = alpha * 0.75;
      ctx.fillStyle = "#d6dfb4";
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, 1.5 + alpha * 1.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function laneAt(depth) {
    if (lanes.has(depth)) return lanes.get(depth);
    const previous = depth > 0 ? laneAt(depth - 1) : { type: "grass" };
    const previousTwo = depth > 1 ? laneAt(depth - 2) : { type: "grass" };
    let type = "grass";
    if (depth >= 3) {
      const roll = Math.random();
      const grassChance=roadDifficulty==="easy"?.33:roadDifficulty==="hard"?.15:.23;
      const roadChance=roadDifficulty==="easy"?.65:roadDifficulty==="hard"?.68:.67;
      if (previous.type === "water" && previousTwo.type === "water") type = "grass";
      else if (roll < grassChance) type = "grass";
      else if (roll < roadChance) type = "road";
      else type = "water";
      const escapeChance=roadDifficulty==="easy"?.78:roadDifficulty==="hard"?.35:.55;
      if (previous.type === "road" && previousTwo.type === "road" && Math.random() < escapeChance) type = "grass";
    }
    const direction = depth % 2 === 0 ? 1 : -1;
    const depthDifficulty = Math.min(0.45, Math.floor(depth / 14) * 0.07);
    const speedMultiplier=roadDifficulty==="easy"?.82:roadDifficulty==="hard"?1.24:1;
    const lane = { depth, type, direction, speed: (type === "water" ? 0.38 + Math.random() * 0.15 + depthDifficulty : 0.66 + Math.random() * 0.42 + depthDifficulty)*speedMultiplier, objects: [] };
    if (type === "road") {
      const count = Math.random() < (roadDifficulty==="easy"?.76:roadDifficulty==="hard"?.32:.55) ? 2 : 3;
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
    // Render one real object only. Do not mirror it at the opposite edge:
    // that made cars and logs appear to teleport before leaving the screen.
    callback(object.x);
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
    for (const object of lane.objects) {
      let collision = null;
      eachWrappedObject(object, start => {
        if (!collision && x + 0.78 > start + 0.08 && x + 0.22 < start + object.length - 0.08) {
          collision = { object, startX: start };
        }
      });
      if (collision) return collision;
    }
    return null;
  }

  function reset() {
    lanes = new Map();
    try { best=Number(localStorage.getItem(roadBestKey()) || (roadDifficulty==="medium"?localStorage.getItem("arcadia-roadhopper-best"):0) || 0); if(roadDifficulty==="medium"&&best)localStorage.setItem(roadBestKey(),String(best)); } catch (_) {}
    playerX = 6;
    playerDepth = 0;
    furthest = 0;
    score = 0;
    state = "ready";
    cameraY = 0;
    cameraTarget = 0;
    visualOffsetX = 0;
    moveAnimation = { fromX: 6, toX: 6, fromDepth: 0, toDepth: 0, started: 0, duration: 245 };
    particles = [];
    gameTime = 0;
    lastTime = 0;
    lastMove = 0;
    deathAnimation = null;
    moveAnimation = { fromX: 6, toX: 6, fromDepth: 0, toDepth: 0, started: 0, duration: 112 };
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

  // Draws the same vehicle sprite used by the lane renderer and collision animation.
  function drawVehicleSprite(startX, y, object) {
    const left = startX * TILE;
    const width = object.length * TILE;
    const bodyX = left + 1;
    const bodyW = width - 2;
    ctx.fillStyle = "rgba(0,0,0,.28)";
    roundedRect(bodyX + 2, y + 12, bodyW, 22, 7);
    ctx.fillStyle = "#202629";
    roundedRect(bodyX + 3, y + 7, bodyW - 5, 27, 7);
    ctx.fillStyle = object.color;
    roundedRect(bodyX, y + 7, bodyW - 2, 23, 7);
    ctx.fillStyle = "rgba(255,255,255,.2)";
    roundedRect(bodyX + 4, y + 8, bodyW - 10, 4, 3);
    ctx.fillStyle = "#202d35";
    roundedRect(bodyX + bodyW * 0.27, y + 10, bodyW * 0.43, 10, 4);
    ctx.fillStyle = "rgba(209,235,239,.68)";
    roundedRect(bodyX + bodyW * 0.31, y + 11, bodyW * 0.34, 3, 2);
    ctx.fillStyle = "#1c2226";
    ctx.fillRect(bodyX + bodyW * 0.17, y + 4, 7, 6);
    ctx.fillRect(bodyX + bodyW * 0.72, y + 4, 7, 6);
    ctx.fillRect(bodyX + bodyW * 0.17, y + 28, 7, 6);
    ctx.fillRect(bodyX + bodyW * 0.72, y + 28, 7, 6);
    ctx.fillStyle = "#f4e3a2";
    ctx.fillRect(bodyX + bodyW - 5, y + 13, 3, 4);
    ctx.fillRect(bodyX + bodyW - 5, y + 22, 3, 4);
    ctx.fillStyle = "#d66c62";
    ctx.fillRect(bodyX + 1, y + 13, 3, 4);
    ctx.fillRect(bodyX + 1, y + 22, 3, 4);
  }

  function drawGrass(y, depth) {
    const gradient = ctx.createLinearGradient(0, y, 0, y + TILE);
    gradient.addColorStop(0, depth % 2 ? "#31583d" : "#2d5239");
    gradient.addColorStop(1, depth % 2 ? "#294a34" : "#284a33");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, y, canvas.width, TILE);
    for (let x = 0; x < COLS; x++) {
      const seed = Math.abs(Math.sin((depth + 1) * 91 + x * 37) * 10000) % 1;
      const px = x * TILE + 5 + seed * 24;
      const py = y + 6 + ((seed * 31) % 20);
      if (seed > 0.78) {
        ctx.fillStyle = "rgba(20,43,29,.28)";
        ctx.beginPath(); ctx.ellipse(px + 5, py + 18, 8, 3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = seed > 0.9 ? "#688d51" : "#527849";
        ctx.beginPath(); ctx.arc(px + 4, py + 11, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(px + 9, py + 9, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(222,239,177,.28)";
        ctx.beginPath(); ctx.arc(px + 2, py + 8, 2, 0, Math.PI * 2); ctx.fill();
      } else if (seed < 0.19) {
        ctx.strokeStyle = "rgba(190,219,145,.65)";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(px, py + 13); ctx.lineTo(px + 1, py + 4); ctx.stroke();
        ctx.fillStyle = "#d8d89a";
        ctx.beginPath(); ctx.arc(px + 1, py + 4, 2.2, 0, Math.PI * 2); ctx.fill();
      } else if (seed > 0.55) {
        ctx.fillStyle = "rgba(190,219,145,.22)";
        ctx.fillRect(px, py + 5, 2, 8);
        ctx.fillRect(px + 5, py + 8, 2, 6);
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
      const roadGradient = ctx.createLinearGradient(0, y, 0, y + TILE);
      roadGradient.addColorStop(0, "#555d60");
      roadGradient.addColorStop(0.5, "#454c4f");
      roadGradient.addColorStop(1, "#394145");
      ctx.fillStyle = roadGradient;
      ctx.fillRect(0, y, canvas.width, TILE);
      ctx.fillStyle = "rgba(232,222,184,.8)";
      ctx.fillRect(0, y + 1, canvas.width, 2);
      ctx.fillRect(0, y + TILE - 3, canvas.width, 2);
      ctx.fillStyle = "rgba(255,255,255,.34)";
      for (let x = 0; x < COLS; x += 2) {
        ctx.fillRect(x * TILE + 7, y + TILE / 2 - 1, 22, 2);
      }
      lane.objects.forEach(object => {
        eachWrappedObject(object, x => {
          if (x > COLS || x + object.length < 0) return;
          const isAnimatedCopy = state === "dying" && deathAnimation &&
            deathAnimation.vehicle === object &&
            Math.abs(x - deathAnimation.vehicleStartX) < 0.0001;
          if (!isAnimatedCopy) drawVehicleSprite(x, y, object);
        });
      });
      return;
    }
    const waterGradient = ctx.createLinearGradient(0, y, 0, y + TILE);
    waterGradient.addColorStop(0, "#2c7890");
    waterGradient.addColorStop(0.55, "#24677e");
    waterGradient.addColorStop(1, "#1c536c");
    ctx.fillStyle = waterGradient;
    ctx.fillRect(0, y, canvas.width, TILE);
    ctx.strokeStyle = "rgba(206,239,239,.19)";
    ctx.lineWidth = 1;
    for (let x = 0; x < COLS; x += 1) {
      const waveX = x * TILE + ((gameTime * 17 + lane.depth * 9 + x * 11) % 25);
      const waveY = y + 8 + ((x + lane.depth) % 3) * 10;
      ctx.beginPath();
      ctx.moveTo(waveX, waveY);
      ctx.quadraticCurveTo(waveX + 5, waveY - 3, waveX + 11, waveY);
      ctx.stroke();
    }
    lane.objects.forEach(object => eachWrappedObject(object, x => {
      if (x > COLS || x + object.length < 0) return;
      const left = x * TILE;
      const width = object.length * TILE;
      ctx.fillStyle = "rgba(0,0,0,.24)";
      roundedRect(left + 2, y + 13, width, 23, 8);
      ctx.fillStyle = "#754a31";
      roundedRect(left, y + 6, width, 27, 8);
      ctx.fillStyle = "#a87548";
      roundedRect(left + 3, y + 8, Math.max(8, width - 6), 7, 4);
      ctx.fillStyle = "rgba(230,190,130,.42)";
      ctx.fillRect(left + 8, y + 10, Math.max(8, width - 16), 2);
      ctx.strokeStyle = "rgba(59,35,22,.55)";
      ctx.lineWidth = 2;
      for (let ring = 0; ring < Math.max(1, Math.floor(width / 45)); ring++) {
        const ringX = left + 16 + ring * 31;
        ctx.beginPath();
        ctx.ellipse(ringX, y + 22, 3, 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }));
  }

  function drawPlayer() {
    const visual = playerVisual();
    const y = screenRow(visual.depth) * TILE;
    const centerX = visual.x * TILE + TILE / 2;
    const hopHeight = visual.hop * 7 + Math.sin(gameTime * 3.2) * 0.7;
    const bodyY = y + 6 - hopHeight;
    ctx.fillStyle = "rgba(0,0,0,.25)";
    ctx.beginPath();
    ctx.ellipse(centerX, y + 34, 13 - visual.hop * 3, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(centerX, bodyY + 17);
    ctx.rotate(Math.sin(visual.progress * Math.PI) * -0.07);
    ctx.fillStyle = "#f3ead4";
    ctx.beginPath(); ctx.ellipse(0, 2, 11, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff8e9";
    ctx.beginPath(); ctx.ellipse(-1, -3, 8, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e5aa66";
    roundedRect(-8, 12, 7, 5, 2);
    roundedRect(2, 12, 7, 5, 2);
    ctx.fillStyle = "#d7d0bc";
    ctx.beginPath(); ctx.ellipse(-8, 1, 4, 5, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d98d51";
    ctx.beginPath(); ctx.moveTo(7, -2); ctx.lineTo(15, 1); ctx.lineTo(7, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#d96f68";
    ctx.beginPath(); ctx.arc(-2, -13, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(2, -12, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#273027";
    ctx.beginPath(); ctx.arc(4, -5, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(228,135,118,.55)";
    ctx.beginPath(); ctx.arc(7, 1, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawDeathEffects() {
    if (!deathAnimation) return;
    const elapsed = Math.max(0, (performance.now() - deathAnimation.started) / 1000);
    const x = deathAnimation.x * TILE + TILE / 2;
    const laneY = screenRow(deathAnimation.depth) * TILE;
    const y = laneY + TILE / 2;

    if (deathAnimation.type === "water") {
      // A short hop followed by a splash on the water surface.
      if (elapsed < 0.16) drawPlayer();
      ctx.save();
      const ringProgress = Math.min(1, elapsed / 0.78);
      ctx.globalAlpha = Math.max(0, 0.82 * (1 - ringProgress));
      ctx.strokeStyle = "#b9edf0";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x, y + 9, 7 + ringProgress * 38, 4 + ringProgress * 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = Math.max(0, 0.92 * (1 - ringProgress));
      ctx.fillStyle = "#d2f3e7";
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8;
        const travel = 8 + ringProgress * 19;
        const dropX = x + Math.cos(angle) * travel;
        const dropY = y + 8 + Math.sin(angle) * travel * 0.48 - Math.sin(ringProgress * Math.PI) * 7;
        ctx.beginPath();
        ctx.ellipse(dropX, dropY, 2.2 * (1 - ringProgress * 0.45), 3.8 * (1 - ringProgress * 0.45), angle, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (elapsed > 0.28 && elapsed < 0.78) {
        ctx.fillStyle = "rgba(187,231,233,.55)";
        for (let i = 0; i < 3; i++) {
          const bubbleY = y + 13 - ((elapsed * 30 + i * 8) % 24);
          ctx.beginPath();
          ctx.arc(x - 9 + i * 9, bubbleY, 2 + i * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      return;
    }

    const vehicle = deathAnimation.vehicle;
    if (deathAnimation.type === "car-bump") {
      // The exact car that was touched stays at its collision position and jolts.
      const shake = elapsed < 0.24
        ? Math.sin(elapsed * 58) * (1 - elapsed / 0.24) * 0.055
        : 0;
      const carX = deathAnimation.vehicleStartX + shake;
      const kick = Math.sin(Math.min(1, elapsed / 0.42) * Math.PI);
      ctx.save();
      ctx.translate(-deathAnimation.approachX * 12 * kick, deathAnimation.approachDepth * 12 * kick);
      drawPlayer();
      ctx.restore();
      if (vehicle) drawVehicleSprite(carX, laneY, vehicle);

      if (elapsed < 0.48) {
        ctx.save();
        ctx.strokeStyle = "#f2d18a";
        ctx.lineWidth = 2.5;
        const fade = 1 - elapsed / 0.48;
        ctx.globalAlpha = fade;
        for (let i = 0; i < 5; i++) {
          const angle = i * Math.PI * 2 / 5 + elapsed * 5;
          const sx = x + Math.cos(angle) * (15 + elapsed * 10);
          const sy = y - 3 + Math.sin(angle) * (10 + elapsed * 10);
          ctx.beginPath();
          ctx.moveTo(sx - 3, sy - 3);
          ctx.lineTo(sx + 3, sy + 3);
          ctx.moveTo(sx + 3, sy - 3);
          ctx.lineTo(sx - 3, sy + 3);
          ctx.stroke();
        }
        ctx.restore();
      }
      return;
    }

    if (deathAnimation.type === "car-side") {
      // The same vehicle continues in its lane and direction, passing over the player.
      drawPlayer();
      if (vehicle) {
        const carX = deathAnimation.vehicleStartX +
          deathAnimation.vehicleDirection * deathAnimation.vehicleSpeed * elapsed;
        drawVehicleSprite(carX, laneY, vehicle);
      }
      if (elapsed < 0.5) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - elapsed / 0.5);
        ctx.strokeStyle = "#f2d18a";
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 5; i++) {
          const angle = i * Math.PI * 2 / 5 + elapsed * 4;
          const sx = x + Math.cos(angle) * (16 + elapsed * 12);
          const sy = y - 3 + Math.sin(angle) * (10 + elapsed * 12);
          ctx.beginPath();
          ctx.moveTo(sx - 3, sy - 3);
          ctx.lineTo(sx + 3, sy + 3);
          ctx.moveTo(sx + 3, sy - 3);
          ctx.lineTo(sx - 3, sy + 3);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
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
    const background = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    background.addColorStop(0, "#294835");
    background.addColorStop(1, "#172b20");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const top = Math.floor(cameraStart());
    for (let depth = top; depth <= top + ROWS; depth++) {
      const row = screenRow(depth);
      if (row < -1 || row > ROWS) continue;
      drawLane(laneAt(depth), row);
    }
    drawParticles();
    if (state === "dying") drawDeathEffects();
    else if (state !== "over") drawPlayer();
    if (state === "ready") drawOverlay("Road Hopper", t("startHint"));
    if (state === "paused") drawOverlay(t("paused"), t("startHint"));
    if (state === "over") drawOverlay(t("over"), t("overHint"));
  }

  function finish(cause, collision = null, approach = null) {
    if (state !== "running") return;
    state = "dying";
    const isWater = cause === "water";
    const isSideHit = cause === "car-side";
    let duration = isWater ? 980 : 850;
    if (isSideHit && collision) {
      const distance = collision.direction > 0
        ? Math.max(0.4, playerX + 1.15 - collision.startX)
        : Math.max(0.4, collision.startX + collision.object.length - (playerX - 0.15));
      duration = Math.max(550, Math.min(1800, distance / Math.max(0.25, collision.speed) * 1000 + 100));
    }
    deathAnimation = {
      type: isWater ? "water" : isSideHit ? "car-side" : "car-bump",
      started: performance.now(),
      x: playerX,
      depth: playerDepth,
      duration,
      vehicle: collision ? collision.object : null,
      vehicleStartX: collision ? collision.startX : 0,
      vehicleDirection: collision ? collision.direction : 0,
      vehicleSpeed: collision ? collision.speed : 0,
      approachX: approach ? approach.x : 0,
      approachDepth: approach ? approach.depth : 0
    };
    playSfx(isWater ? "splash" : isSideHit ? "sideHit" : "bump");
    updateStatus();
    draw();
  }

  function checkPlayerLane(kind = "side", approach = null) {
    const lane = laneAt(playerDepth);
    if (lane.type === "road") {
      const collision = vehicleAt(playerX, lane);
      if (collision) {
        finish(kind === "bump" ? "car-bump" : "car-side", {
          ...collision,
          direction: lane.direction,
          speed: lane.speed
        }, approach);
        return false;
      }
    }
    if (lane.type === "water" && !logAt(playerX, lane)) {
      finish("water");
      return false;
    }
    return true;
  }

  function move(direction) {
    if (state !== "running") return;
    const now = performance.now();
    // Quick hop cadence: accept a new move roughly every 100 ms.
    // A new hop can begin before the previous short animation fully ends.
    if (now - lastMove < (roadDifficulty==="easy"?85:roadDifficulty==="hard"?115:100)) return;

    const currentVisual = playerVisual();
    const oldX = playerX;
    const oldDepth = playerDepth;
    if (direction === "left") playerX = Math.max(0, playerX - 1);
    if (direction === "right") playerX = Math.min(COLS - 1, playerX + 1);
    if (direction === "up") playerDepth += 1;
    if (direction === "down") playerDepth = Math.max(0, playerDepth - 1);
    if (oldX === playerX && oldDepth === playerDepth) return;

    visualOffsetX = 0;
    moveAnimation = {
      fromX: currentVisual.x,
      toX: playerX,
      fromDepth: currentVisual.depth,
      toDepth: playerDepth,
      started: now,
      duration: 112
    };
    lastMove = now;
    addHopParticles(oldX, oldDepth);
    playSfx("hop");
    laneAt(playerDepth);
    cameraTarget = Math.max(0, playerDepth - 6);

    if (playerDepth > furthest) {
      furthest = playerDepth;
      score = furthest;
      if (score > best) {
        best = score;
        try { localStorage.setItem(roadBestKey(), String(best)); } catch (_) {}
      }
      updateStatus();
    }
    checkPlayerLane("bump", { x: playerX - oldX, depth: playerDepth - oldDepth });
    draw();
  }

  function update(delta) {
    gameTime += delta;
    updateParticles(delta);
    if (state === "dying") {
      if (deathAnimation && (performance.now() - deathAnimation.started) >= deathAnimation.duration) {
        state = "over";
        if (score > 0 && window.ArcadiaScores) {
          window.ArcadiaScores.submit("road-hopper-"+roadDifficulty, score);
        }
        updateStatus();
      }
      return;
    }
    if (state !== "running") return;
    const cameraEase = Math.min(1, delta * 8.5);
    cameraY += (cameraTarget - cameraY) * cameraEase;
    const top = Math.floor(cameraStart());
    for (let depth = top; depth <= top + ROWS; depth++) {
      const lane = laneAt(depth);
      if (lane.type === "grass") continue;
      for (const object of lane.objects) {
        const minX = -object.length - 0.2;
        const wrapSpan = COLS + object.length + 0.4;
        const movedX = object.x + lane.direction * lane.speed * delta;
        object.x = minX + (((movedX - minX) % wrapSpan) + wrapSpan) % wrapSpan;
      }
    }

    const playerLane = laneAt(playerDepth);
    if (playerLane.type === "water") {
      const carry = playerLane.direction * playerLane.speed * delta;
      playerX += carry;
      visualOffsetX += carry;
      if (playerX < -0.35 || playerX > COLS - 0.65 || !logAt(playerX, playerLane)) { finish("water"); return; }
    }
    if (!checkPlayerLane()) return;
  }

  function loop(timestamp) {
    if (state !== "running" && state !== "dying") return;
    const delta = lastTime ? Math.min(0.045, (timestamp - lastTime) / 1000) : 0;
    lastTime = timestamp;
    update(delta);
    draw();
    if (state === "running" || state === "dying") frame = requestAnimationFrame(loop);
  }

  function start() {
    if (state === "running" || state === "dying") return;
    if (state === "over" || state === "ready") reset();
    state = "running";
    lastTime = 0;
    playSfx("start");
    updateStatus();
    frame = requestAnimationFrame(loop);
  }

  function restart() {
    cancelAnimationFrame(frame);
    reset();
    state = "running";
    lastTime = 0;
    playSfx("start");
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
      if(window.ArcadiaScores){
        window.ArcadiaScores.load(document.getElementById("roadLeaderboards"));
        window.ArcadiaScores.refreshPersonalScores();
      }
    });
  });

  document.getElementById("closeRoad").addEventListener("click", async () => {
    window.arcadiaStopRoad();
    await exitRoadFullscreen();
    document.getElementById("roadGame").hidden = true;
  });
  function setRoadDifficulty(level) {
    if(!["easy","medium","hard"].includes(level)||level===roadDifficulty)return;
    if(state==="running")pause();
    roadDifficulty=level;
    document.querySelectorAll("[data-road-difficulty]").forEach(button=>{
      const active=button.dataset.roadDifficulty===level;
      button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));
    });
    reset();
    const scores=window.ArcadiaScores&&window.ArcadiaScores.getPersonalScores();
    if(scores){
      best=Number(scores["road-hopper-"+level])||0;
      try{if(best>0)localStorage.setItem(roadBestKey(),String(best));else localStorage.removeItem(roadBestKey());}catch(_){}
      updateStatus();
    }
  }
  document.querySelectorAll("[data-road-difficulty]").forEach(button=>button.addEventListener("click",()=>setRoadDifficulty(button.dataset.roadDifficulty)));
  window.addEventListener("arcadia:personal-scores-updated",event=>{
    const scores=event.detail&&event.detail.scores;if(!scores||typeof scores!=="object")return;
    best=Number(scores["road-hopper-"+roadDifficulty])||0;
    try{if(best>0)localStorage.setItem(roadBestKey(),String(best));else localStorage.removeItem(roadBestKey());}catch(_){}
    updateStatus();
  });
  document.getElementById("roadStart").addEventListener("click", start);
  document.getElementById("roadPause").addEventListener("click", pause);
  document.getElementById("roadSoundToggle").addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    updateSoundButton();
    if (soundEnabled) playSfx("start");
  });
  updateSoundButton();
  document.getElementById("roadRestart").addEventListener("click", restart);
  document.querySelectorAll("[data-road-dir]").forEach(button => {
    button.addEventListener("click", () => move(button.dataset.roadDir));
  });
  bindSwipeControls(canvas, move, () => move("up"));
  document.addEventListener("keydown", event => {
    if (document.getElementById("roadGame").hidden) return;
    if(event.target&&event.target.closest&&event.target.closest("input,textarea,select,[contenteditable='true']"))return;
    const keys = {
      ArrowUp: "up", w: "up", W: "up",
      ArrowDown: "down", s: "down", S: "down",
      ArrowLeft: "left", a: "left", A: "left",
      ArrowRight: "right", d: "right", D: "right"
    };
    const direction = keys[event.key];
    if (event.target && event.target.closest && event.target.closest("input, textarea, select, [contenteditable='true']")) return;
    if (event.key.toLowerCase() === "r") {
      event.preventDefault();
      restart();
    } else if (direction) {
      event.preventDefault();
      move(direction);
    } else if (event.code === "Space" && state !== "over" && state !== "dying") {
      event.preventDefault();
      state === "running" ? pause() : start();
    }
  });
  document.getElementById("languageToggle").addEventListener("click", () => {
    updateStatus();
    updateSoundButton();
  });
  reset();
})();
