(() => {
  "use strict";

  const ACCOUNTS_KEY = "arcadia-local-accounts-v1";
  const CURRENT_KEY = "arcadia-local-current-user-v1";
  const ITERATIONS = 180000;
  const encoder = new TextEncoder();

  const el = id => document.getElementById(id);
  const dialog = el("accountDialog");
  const openButton = el("accountOpen");
  const closeButton = el("accountClose");
  const usernameInput = el("accountUsername");
  const passwordInput = el("accountPassword");
  const authView = el("accountAuthView");
  const profileView = el("accountProfileView");
  const submitButton = el("accountSubmit");
  const switchButton = el("accountSwitch");
  const logoutButton = el("accountLogout");
  const notice = el("accountNotice");

  const copy = {
    de: {
      open: "Anmelden", openAs: name => name,
      loginTitle: "Bei Arcadia anmelden", registerTitle: "Konto erstellen",
      loginDescription: "Melde dich mit deinem Benutzernamen an.",
      registerDescription: "Erstelle ein lokales Arcadia-Profil.",
      username: "Benutzername", passwordLogin: "Passwort", passwordRegister: "Passwort (optional)",
      usernamePlaceholder: "3–20 Zeichen",
      passwordLoginPlaceholder: "Dein Passwort", passwordRegisterPlaceholder: "Leer lassen für kein Passwort",
      loginHint: "Du bleibst auf diesem Gerät in diesem Browser angemeldet.",
      registerHint: "Das Passwort ist optional. Ohne Passwort kann jeder mit Zugriff auf dieses Gerät den Namen verwenden.",
      login: "Anmelden", register: "Konto erstellen",
      toRegister: "Noch kein Konto? Konto erstellen", toLogin: "Du hast schon ein Konto? Anmelden",
      profileLabel: "Du bist angemeldet als", remember: "Du bleibst auf diesem Gerät in diesem Browser angemeldet.",
      logout: "Abmelden",
      localNote: "Dieses Konto wird nur in diesem Browser auf diesem Gerät gespeichert. Browserdaten löschen bedeutet auch, dass die Konten verloren gehen. Ein vergessenes Passwort kann nicht zurückgesetzt werden.",
      invalidName: "Der Benutzername muss 3–20 Zeichen lang sein und darf nur Buchstaben, Zahlen, _ oder - enthalten.",
      duplicate: "Dieser Benutzername ist bereits vergeben.",
      shortPassword: "Das Passwort muss mindestens 8 Zeichen lang sein.",
      created: "Konto erstellt. Du bist jetzt angemeldet.",
      missing: "Dieses Konto wurde nicht gefunden.",
      passwordRequired: "Für dieses Konto ist ein Passwort erforderlich.",
      wrongPassword: "Das Passwort ist falsch.",
      noPasswordSet: "Für dieses Konto wurde kein Passwort festgelegt. Lass das Feld leer.",
      storageError: "Die lokalen Kontodaten konnten nicht gespeichert werden.",
      cryptoError: "Passwortschutz ist in diesem Browser nicht verfügbar. Du kannst ein Konto ohne Passwort erstellen.",
      busy: "Bitte warten …"
    },
    en: {
      open: "Log in", openAs: name => name,
      loginTitle: "Log in to Arcadia", registerTitle: "Create an account",
      loginDescription: "Log in with your username.",
      registerDescription: "Create a local Arcadia profile.",
      username: "Username", passwordLogin: "Password", passwordRegister: "Password (optional)",
      usernamePlaceholder: "3–20 characters",
      passwordLoginPlaceholder: "Your password", passwordRegisterPlaceholder: "Leave blank for no password",
      loginHint: "You will stay logged in on this device and in this browser.",
      registerHint: "A password is optional. Without one, anyone with access to this device can use the name.",
      login: "Log in", register: "Create account",
      toRegister: "No account yet? Create one", toLogin: "Already have an account? Log in",
      profileLabel: "You are logged in as", remember: "You will stay logged in on this device and in this browser.",
      logout: "Log out",
      localNote: "This account is stored only in this browser on this device. Clearing browser data also deletes the accounts. A forgotten password cannot be reset.",
      invalidName: "Username must be 3–20 characters and may contain only letters, numbers, _ or -.",
      duplicate: "That username is already taken.",
      shortPassword: "Password must be at least 8 characters.",
      created: "Account created. You are now logged in.",
      missing: "Account not found.",
      passwordRequired: "This account requires a password.",
      wrongPassword: "Incorrect password.",
      noPasswordSet: "This account has no password. Leave the field empty.",
      storageError: "The local account data could not be saved.",
      cryptoError: "Password protection is unavailable in this browser. You can create an account without a password.",
      busy: "Please wait …"
    }
  };

  let mode = "login";
  let currentAccount = null;

  function lang() {
    return document.documentElement.lang === "en" ? "en" : "de";
  }
  function t(key, ...args) {
    const value = copy[lang()][key];
    return typeof value === "function" ? value(...args) : value;
  }
  function readAccounts() {
    try {
      const value = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "[]");
      return Array.isArray(value) ? value.filter(item => item && typeof item.username === "string") : [];
    } catch (_) {
      return [];
    }
  }
  function writeAccounts(accounts) {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  }
  function normalizedName(name) {
    return name.trim().toLowerCase();
  }
  function setNotice(message = "") {
    notice.textContent = message;
  }
  function updateLanguage() {
    const loggedIn = Boolean(currentAccount);
    openButton.textContent = loggedIn ? t("openAs", currentAccount.username) : t("open");
    el("accountTitle").textContent = loggedIn
      ? (lang() === "de" ? "Dein Arcadia-Konto" : "Your Arcadia account")
      : t(mode === "register" ? "registerTitle" : "loginTitle");
    el("accountDescription").textContent = loggedIn
      ? (lang() === "de" ? "Dein lokales Profil auf diesem Gerät." : "Your local profile on this device.")
      : t(mode === "register" ? "registerDescription" : "loginDescription");
    el("accountUsernameLabel").textContent = t("username");
    el("accountPasswordLabel").textContent = t(mode === "register" ? "passwordRegister" : "passwordLogin");
    usernameInput.placeholder = t("usernamePlaceholder");
    passwordInput.placeholder = t(mode === "register" ? "passwordRegisterPlaceholder" : "passwordLoginPlaceholder");
    el("accountHint").textContent = t(mode === "register" ? "registerHint" : "loginHint");
    submitButton.textContent = t(mode === "register" ? "register" : "login");
    switchButton.textContent = t(mode === "register" ? "toLogin" : "toRegister");
    el("accountProfileLabel").textContent = t("profileLabel");
    el("accountRememberHint").textContent = t("remember");
    logoutButton.textContent = t("logout");
    el("accountLocalNote").textContent = t("localNote");
    authView.hidden = loggedIn;
    profileView.hidden = !loggedIn;
    if (loggedIn) el("accountProfileName").textContent = currentAccount.username;
  }

  function showDialog() {
    mode = currentAccount ? "login" : "login";
    setNotice("");
    usernameInput.value = "";
    passwordInput.value = "";
    updateLanguage();
    if (!dialog.open) dialog.showModal();
  }
  function closeDialog() {
    if (dialog.open) dialog.close();
  }

  function toBytes(base64) {
    const binary = atob(base64);
    return Uint8Array.from(binary, char => char.charCodeAt(0));
  }
  function toBase64(bytes) {
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  }
  async function passwordHash(password, saltBytes) {
    if (!window.crypto || !crypto.subtle || !crypto.getRandomValues) throw new Error("CRYPTO_UNAVAILABLE");
    const material = await crypto.subtle.importKey(
      "raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]
    );
    const bits = await crypto.subtle.deriveBits({
      name: "PBKDF2",
      salt: saltBytes,
      iterations: ITERATIONS,
      hash: "SHA-256"
    }, material, 256);
    return new Uint8Array(bits);
  }
  function sameBytes(left, right) {
    if (left.length !== right.length) return false;
    let difference = 0;
    for (let i = 0; i < left.length; i++) difference |= left[i] ^ right[i];
    return difference === 0;
  }
  function signIn(account) {
    currentAccount = account;
    localStorage.setItem(CURRENT_KEY, account.normalized);
    passwordInput.value = "";
    usernameInput.value = "";
    setNotice("");
    updateLanguage();
  }

  async function submitAuth() {
    const username = usernameInput.value.trim();
    const normalized = normalizedName(username);
    const password = passwordInput.value;
    submitButton.disabled = true;
    switchButton.disabled = true;
    setNotice(t("busy"));
    try {
      if (!/^[A-Za-z0-9_-]{3,20}$/.test(username)) {
        setNotice(t("invalidName"));
        return;
      }
      const accounts = readAccounts();
      const existing = accounts.find(account => account.normalized === normalized);

      if (mode === "register") {
        if (existing) {
          setNotice(t("duplicate"));
          return;
        }
        if (password && password.length < 8) {
          setNotice(t("shortPassword"));
          return;
        }
        let salt = null;
        let hash = null;
        if (password) {
          try {
            const saltBytes = crypto.getRandomValues(new Uint8Array(16));
            const hashBytes = await passwordHash(password, saltBytes);
            salt = toBase64(saltBytes);
            hash = toBase64(hashBytes);
          } catch (error) {
            if (error && error.message === "CRYPTO_UNAVAILABLE") {
              setNotice(t("cryptoError"));
              return;
            }
            throw error;
          }
        }
        const account = {
          username,
          normalized,
          salt,
          hash,
          createdAt: new Date().toISOString()
        };
        accounts.push(account);
        writeAccounts(accounts);
        signIn(account);
        return;
      }

      if (!existing) {
        setNotice(t("missing"));
        return;
      }
      if (existing.hash) {
        if (!password) {
          setNotice(t("passwordRequired"));
          return;
        }
        let candidate;
        try {
          candidate = await passwordHash(password, toBytes(existing.salt));
        } catch (error) {
          if (error && error.message === "CRYPTO_UNAVAILABLE") {
            setNotice(t("cryptoError"));
            return;
          }
          throw error;
        }
        if (!sameBytes(candidate, toBytes(existing.hash))) {
          setNotice(t("wrongPassword"));
          return;
        }
      } else if (password) {
        setNotice(t("noPasswordSet"));
        return;
      }
      signIn(existing);
    } catch (_) {
      setNotice(t("storageError"));
    } finally {
      submitButton.disabled = false;
      switchButton.disabled = false;
    }
  }

  function restoreSession() {
    try {
      const normalized = localStorage.getItem(CURRENT_KEY);
      if (!normalized) return;
      currentAccount = readAccounts().find(account => account.normalized === normalized) || null;
      if (!currentAccount) localStorage.removeItem(CURRENT_KEY);
    } catch (_) {
      currentAccount = null;
    }
    updateLanguage();
  }

  openButton.addEventListener("click", showDialog);
  closeButton.addEventListener("click", closeDialog);
  dialog.addEventListener("click", event => {
    if (event.target === dialog) closeDialog();
  });
  switchButton.addEventListener("click", () => {
    mode = mode === "login" ? "register" : "login";
    usernameInput.value = "";
    passwordInput.value = "";
    setNotice("");
    updateLanguage();
  });
  submitButton.addEventListener("click", submitAuth);
  [usernameInput, passwordInput].forEach(input => {
    input.addEventListener("keydown", event => {
      if (event.key === "Enter") {
        event.preventDefault();
        submitAuth();
      }
    });
  });
  logoutButton.addEventListener("click", () => {
    try { localStorage.removeItem(CURRENT_KEY); } catch (_) {}
    currentAccount = null;
    mode = "login";
    setNotice("");
    updateLanguage();
    closeDialog();
  });
  el("languageToggle").addEventListener("click", updateLanguage);

  restoreSession();
})();