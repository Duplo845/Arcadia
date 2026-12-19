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
    openGame: "Spiel öffnen", emptyState: "Keine passenden Einträge gefunden.",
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
    openGame: "Open game", emptyState: "No matching entries found.",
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
document.querySelectorAll("[data-coming]").forEach(button => {
  button.addEventListener("click", () => {
    toast.textContent = translations[language].coming;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 2300);
  });
});
document.getElementById("year").textContent = new Date().getFullYear();
setLanguage("de");
