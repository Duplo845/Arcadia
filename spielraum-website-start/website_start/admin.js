(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const accountList = $("accountList");
  const statusMessage = $("statusMessage");
  const emptyState = $("emptyState");
  const searchInput = $("searchInput");
  const refreshButton = $("refreshButton");
  const logoutButton = $("logoutButton");
  let accounts = [];
  let busy = false;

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

  searchInput.addEventListener("input", render);
  refreshButton.addEventListener("click", loadAccounts);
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
})();
