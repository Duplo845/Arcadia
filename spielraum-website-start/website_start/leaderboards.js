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

  const LEADERBOARD_CACHE_MS = 30000;
  const PERSONAL_REFRESH_MS = 120000;
  const loadedAt = new WeakMap();
  const inFlight = new WeakMap();
  let personalScores = null;
  let personalScoresRequest = null;
  let lastPersonalScoresFetchAt = 0;

  const language = () => document.documentElement.lang === "en" ? "en" : "de";
  const label = key => labels[language()][key];

  function setStatus(root, message) {
    const status = root.querySelector("[data-leaderboard-status]");
    if (status) status.textContent = message || "";
  }

  function collectRoots(root = document) {
    const roots = [];
    if (root instanceof Element && root.matches("[data-leaderboard]")) roots.push(root);
    if (root.querySelectorAll) roots.push(...root.querySelectorAll("[data-leaderboard]"));
    return [...new Set(roots)];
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
      const formattedScore = Number(entry.score).toLocaleString(language() === "de" ? "de-DE" : "en-US");
      const gameId=root.dataset.leaderboard;
      const movesBoard = gameId.startsWith("memory-match-") || gameId.startsWith("laser-logic-") || ["memory-match","laser-logic-no-hints","laser-logic-hints"].includes(gameId);
      const timeBoard = gameId==="prism-maze" || gameId.startsWith("prism-maze-");
      score.textContent = movesBoard
        ? formattedScore + (language() === "de" ? " Züge" : " moves")
        : timeBoard ? formattedScore + " s" : formattedScore;

      row.append(rank, username, score);
      list.append(row);
    }
  }

  async function fetchBoards(roots) {
    // The Worker accepts at most six categories per batch (Laser Logic uses all six).
    for(let offset=0;offset<roots.length;offset+=6){
      const group=roots.slice(offset,offset+6);
      const ids=group.map(root=>root.dataset.leaderboard);
      const url="/api/leaderboards/batch?games="+encodeURIComponent(ids.join(","));
      const response=await fetch(url,{
        method:"GET",
        credentials:"same-origin",
        cache:"no-store",
        headers:{"Accept":"application/json"}
      });
      const data=await response.json();
      if(!response.ok||data.ok!==true||!data.leaderboards)throw new Error("LEADERBOARD_REQUEST_FAILED");
      for(const root of group){
        const entries=data.leaderboards[root.dataset.leaderboard];
        if(!Array.isArray(entries))throw new Error("LEADERBOARD_RESPONSE_INVALID");
        renderEntries(root,entries);
        setStatus(root,entries.length?"":label("empty"));
        loadedAt.set(root,Date.now());
      }
    }
  }
  async function load(root = document, options = {}) {
    const force = options.force === true;
    const roots = collectRoots(root);
    if (!roots.length) return;

    const pending = roots.map(element => inFlight.get(element)).filter(Boolean);
    const now = Date.now();
    const eligible = roots.filter(element =>
      !inFlight.get(element) &&
      (force || now - (loadedAt.get(element) || 0) >= LEADERBOARD_CACHE_MS)
    );

    if (!eligible.length) {
      if (pending.length) await Promise.allSettled([...new Set(pending)]);
      return;
    }

    eligible.forEach(element => setStatus(element, label("loading")));
    const request = fetchBoards(eligible)
      .catch(() => {
        eligible.forEach(element => setStatus(element, label("error")));
      })
      .finally(() => {
        for (const element of eligible) {
          if (inFlight.get(element) === request) inFlight.delete(element);
        }
      });
    eligible.forEach(element => inFlight.set(element, request));
    await Promise.allSettled([...new Set([...pending, request])]);
  }

  function mount(root = document) {
    // Register panels without fetching anything. Data is loaded only when a game opens.
    return collectRoots(root);
  }

  function dispatchPersonalScores() {
    if (!personalScores) return;
    window.dispatchEvent(new CustomEvent("arcadia:personal-scores-updated", {
      detail: { scores: personalScores }
    }));
  }

  function setPersonalScores(scores) {
    personalScores = scores && typeof scores === "object" ? { ...scores } : null;
    lastPersonalScoresFetchAt = Date.now();
    dispatchPersonalScores();
  }

  function applySubmittedPersonalScore(gameId, bestScore) {
    if (!Number.isSafeInteger(Number(bestScore))) return;
    if (!personalScores) personalScores = {};
    personalScores[gameId] = Number(bestScore);
    lastPersonalScoresFetchAt = Date.now();
    dispatchPersonalScores();
  }

  async function refreshPersonalScores(force = false) {
    if (personalScoresRequest) return personalScoresRequest;
    if (!force && personalScores === null) return null;
    const now = Date.now();
    if (!force && now - lastPersonalScoresFetchAt < PERSONAL_REFRESH_MS) return personalScores;
    lastPersonalScoresFetchAt = now;

    personalScoresRequest = (async () => {
      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          headers: { "Accept": "application/json" }
        });
        const data = await response.json();
        if (!response.ok || data.ok !== true) throw new Error("PERSONAL_SCORES_REQUEST_FAILED");
        setPersonalScores(data.user ? (data.scores || {}) : null);
        return personalScores;
      } catch (_) {
        return null;
      } finally {
        personalScoresRequest = null;
      }
    })();
    return personalScoresRequest;
  }

  async function submit(gameId, score) {
    if (typeof gameId !== "string" ||
        !/^[a-z0-9][a-z0-9-]{0,39}$/.test(gameId) ||
        !Number.isSafeInteger(score) || score < 0 || score > 1000000000) {
      return { ok: false, message: "Invalid score." };
    }

    try {
      const response = await fetch("/api/leaderboards/submit", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          "Accept": "application/json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ gameId, score })
      });
      let data = {};
      try { data = await response.json(); } catch (_) {}
      if (!response.ok || data.ok !== true) {
        const message = data.message || label("error");
        collectRoots(document).forEach(root => {
          if (root.dataset.leaderboard === gameId) setStatus(root, message);
        });
        return { ok: false, message };
      }

      if (Array.isArray(data.entries)) {
        collectRoots(document).filter(root => root.dataset.leaderboard === gameId).forEach(root => {
          renderEntries(root, data.entries);
          setStatus(root, "");
          loadedAt.set(root, Date.now());
        });
      } else {
        await load(document, { force: true });
      }
      applySubmittedPersonalScore(gameId, data.bestScore);
      return data;
    } catch (_) {
      collectRoots(document).forEach(root => {
        if (root.dataset.leaderboard === gameId) setStatus(root, label("error"));
      });
      return { ok: false, message: label("error") };
    }
  }

  window.ArcadiaScores = Object.freeze({
    submit,
    refreshAll: () => load(document, { force: true }),
    mount,
    load,
    refreshPersonalScores,
    setPersonalScores,
    getPersonalScores: () => personalScores
  });

  mount();
  window.addEventListener("focus", () => refreshPersonalScores());
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshPersonalScores();
  });
})();