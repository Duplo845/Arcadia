(() => {
  "use strict";

  const labels = {
    de: {
      empty: "Noch keine Einträge.",
      loading: "Bestenliste wird geladen …",
      error: "Bestenliste konnte nicht geladen werden.",
      login: "Melde dich an, um Highscores zu speichern.",
      saved: "Highscore gespeichert."
    },
    en: {
      empty: "No scores yet.",
      loading: "Loading leaderboard …",
      error: "Could not load leaderboard.",
      login: "Log in to save high scores.",
      saved: "High score saved."
    }
  };

  const language = () => document.documentElement.lang === "en" ? "en" : "de";
  const label = key => labels[language()][key];

  function setStatus(root, message) {
    const status = root.querySelector("[data-leaderboard-status]");
    if (status) status.textContent = message || "";
  }

  function renderEntries(root, entries) {
    const list = root.querySelector("[data-leaderboard-entries]");
    if (!list) return;
    list.replaceChildren();

    for (const entry of entries) {
      const row = document.createElement("li");
      row.className = "leaderboard-row";

      const rank = document.createElement("span");
      rank.className = "leaderboard-rank";
      rank.textContent = "#" + String(entry.rank);

      const username = document.createElement("span");
      username.className = "leaderboard-username";
      username.textContent = String(entry.username);

      const score = document.createElement("strong");
      score.className = "leaderboard-score";
      const formattedScore=Number(entry.score).toLocaleString(language() === "de" ? "de-DE" : "en-US");
      score.textContent = root.dataset.leaderboard === "memory-match" || root.dataset.leaderboard === "laser-logic-no-hints" || root.dataset.leaderboard === "laser-logic-hints"
        ? formattedScore + (language() === "de" ? " Züge" : " moves")
        : formattedScore;

      row.append(rank, username, score);
      list.append(row);
    }
  }

  async function refresh(root) {
    const gameId = root && root.dataset ? root.dataset.leaderboard : "";
    if (!gameId || !/^[a-z0-9][a-z0-9-]{0,39}$/.test(gameId)) return;
    setStatus(root, label("loading"));

    try {
      const response = await fetch("/api/leaderboards/" + encodeURIComponent(gameId), {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Accept": "application/json" }
      });
      const data = await response.json();
      if (!response.ok || data.ok !== true) throw new Error("LEADERBOARD_REQUEST_FAILED");
      const entries = Array.isArray(data.entries) ? data.entries : [];
      renderEntries(root, entries);
      setStatus(root, entries.length ? "" : label("empty"));
    } catch (_) {
      setStatus(root, label("error"));
    }
  }

  let personalScores = null;
  let personalScoresRequest = null;

  async function refreshPersonalScores() {
    if (personalScoresRequest) return personalScoresRequest;
    personalScoresRequest = (async () => {
      try {
        const response = await fetch("/api/leaderboards/personal", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          headers: { "Accept": "application/json" }
        });
        if (response.status === 401) return null;
        const data = await response.json();
        if (!response.ok || data.ok !== true || !data.scores || typeof data.scores !== "object") {
          throw new Error("PERSONAL_SCORES_REQUEST_FAILED");
        }
        personalScores = data.scores;
        window.dispatchEvent(new CustomEvent("arcadia:personal-scores-updated", {
          detail: { scores: personalScores }
        }));
        return personalScores;
      } catch (_) {
        return null;
      } finally {
        personalScoresRequest = null;
      }
    })();
    return personalScoresRequest;
  }

  function mount(root = document) {
    const roots = [];
    if (root instanceof Element && root.matches("[data-leaderboard]")) roots.push(root);
    if (root.querySelectorAll) roots.push(...root.querySelectorAll("[data-leaderboard]"));

    roots.forEach(element => {
      if (element.dataset.leaderboardMounted === "true") return;
      element.dataset.leaderboardMounted = "true";
      refresh(element);
    });
  }

  async function submit(gameId, score, metadata = {}) {
    if (typeof gameId !== "string" ||
        !/^[a-z0-9][a-z0-9-]{0,39}$/.test(gameId) ||
        !Number.isSafeInteger(score) || score < 0 || score > 1000000000) {
      return { ok: false, message: "Invalid score." };
    }

    try {
      const payload={gameId,score};
      const response = await fetch("/api/leaderboards/submit", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          "Accept": "application/json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      let data = {};
      try { data = await response.json(); } catch (_) {}
      if (!response.ok || data.ok !== true) {
        const message = data.message || label("error");
        document.querySelectorAll("[data-leaderboard]").forEach(root => {
          if (root.dataset.leaderboard === gameId) setStatus(root, message);
        });
        return { ok: false, message };
      }

      const roots = [...document.querySelectorAll("[data-leaderboard]")];
      await Promise.all(roots.filter(root => root.dataset.leaderboard === gameId).map(refresh));
      refreshPersonalScores();
      return data;
    } catch (_) {
      document.querySelectorAll("[data-leaderboard]").forEach(root => {
        if (root.dataset.leaderboard === gameId) setStatus(root, label("error"));
      });
      return { ok: false, message: label("error") };
    }
  }

  window.ArcadiaScores = Object.freeze({
    submit,
    refreshAll: () => mount(),
    mount,
    refreshPersonalScores,
    getPersonalScores: () => personalScores
  });
  mount();
  refreshPersonalScores();
  window.addEventListener("focus", refreshPersonalScores);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshPersonalScores();
  });
  window.setInterval(refreshPersonalScores, 60000);
})();
