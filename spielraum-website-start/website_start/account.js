(() => {
  "use strict";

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
  const adminOpenButton = el("accountAdminOpen");
  const notice = el("accountNotice");
  const recoveryView = el("accountRecoveryView");
  const recoveryCodeElement = el("accountRecoveryCode");
  const copyRecoveryButton = el("accountCopyRecovery");
  const credentialToggle = el("accountCredentialToggle");

  const copy = {
    de: {
      open: "Anmelden", loginTitle: "Bei Arcadia anmelden", registerTitle: "Konto erstellen",
      loginDescription: "Melde dich mit deinem Arcadia-Konto an.",
      registerDescription: "Erstelle ein Arcadia-Konto, das du auf mehreren Geräten verwenden kannst.",
      username: "Benutzername", passwordLogin: "Passwort", recoveryLogin: "Wiederherstellungscode",
      passwordRegister: "Passwort (optional)", usernamePlaceholder: "3–20 Zeichen",
      passwordLoginPlaceholder: "Dein Passwort", recoveryLoginPlaceholder: "Dein Wiederherstellungscode",
      passwordRegisterPlaceholder: "Leer lassen, wenn du kein Passwort möchtest",
      loginHintPassword: "Gib dein Passwort ein. Wenn du kein Passwort festgelegt hast, nutze den Wiederherstellungscode.",
      loginHintRecovery: "Gib deinen einmalig angezeigten Wiederherstellungscode ein.",
      registerHint: "Ein Passwort ist optional. Ohne Passwort ist der Wiederherstellungscode dein Anmeldenachweis. Bewahre ihn sicher auf.",
      useRecoveryCode: "Stattdessen Wiederherstellungscode verwenden",
      usePassword: "Stattdessen Passwort verwenden",
      passwordUnavailable: "Für dieses Konto ist kein Passwort hinterlegt. Nutze den Wiederherstellungscode.",
      cryptoError: "Die sichere Passwortverarbeitung ist in diesem Browser nicht verfügbar.",
      login: "Anmelden", register: "Konto erstellen",
      toRegister: "Noch kein Konto? Konto erstellen", toLogin: "Du hast schon ein Konto? Anmelden",
      profileLabel: "Du bist angemeldet als",
      remember: "Du bleibst auf diesem Gerät angemeldet. Dein Konto ist auch auf anderen Geräten verfügbar.",
      logout: "Abmelden", adminOpen: "Admin-Seite öffnen",
      localNote: "Dein Konto wird auf dem Arcadia-Server gespeichert. Deine Anmeldung bleibt auf diesem Gerät bis zu 30 Tage aktiv.",
      recoveryTitle: "Dein Wiederherstellungscode",
      recoveryDescription: "Speichere diesen Code sicher. Er wird nur bei der Kontoerstellung angezeigt. Du brauchst ihn, wenn du kein Passwort festgelegt hast oder dein Passwort vergisst.",
      copyCode: "Code kopieren", copied: "Wiederherstellungscode kopiert.",
      invalidName: "Der Benutzername muss 3–20 Zeichen lang sein und darf nur Buchstaben, Zahlen, _ oder - enthalten.",
      shortPassword: "Das Passwort muss 3–128 Zeichen lang sein.",
      emptyCredential: "Bitte gib dein Passwort oder deinen Wiederherstellungscode ein.",
      serverUnavailable: "Der Kontodienst ist gerade nicht erreichbar. Bitte später erneut versuchen.",
      databaseMissing: "Die Kontodatenbank ist noch nicht mit dem Arcadia-Server verbunden.",
      busy: "Bitte warten …", logoutFailed: "Abmelden fehlgeschlagen. Bitte erneut versuchen.",
      recoveryMissing: "Der Server hat keinen Wiederherstellungscode zurückgegeben. Bitte melde dich beim Arcadia-Support."
    },
    en: {
      open: "Log in", loginTitle: "Log in to Arcadia", registerTitle: "Create an account",
      loginDescription: "Log in to your Arcadia account.",
      registerDescription: "Create an Arcadia account you can use on multiple devices.",
      username: "Username", passwordLogin: "Password", recoveryLogin: "Recovery code",
      passwordRegister: "Password (optional)", usernamePlaceholder: "3–20 characters",
      passwordLoginPlaceholder: "Your password", recoveryLoginPlaceholder: "Your recovery code",
      passwordRegisterPlaceholder: "Leave blank if you do not want a password",
      loginHintPassword: "Enter your password. If you did not set one, use your recovery code.",
      loginHintRecovery: "Enter the one-time recovery code shown when you created the account.",
      registerHint: "A password is optional. Without one, your recovery code is your sign-in credential. Keep it safe.",
      useRecoveryCode: "Use recovery code instead", usePassword: "Use password instead",
      passwordUnavailable: "This account has no password set. Use the recovery code.",
      cryptoError: "Secure password processing is unavailable in this browser.",
      login: "Log in", register: "Create account",
      toRegister: "No account yet? Create one", toLogin: "Already have an account? Log in",
      profileLabel: "You are logged in as",
      remember: "You will stay logged in on this device. Your account is also available on other devices.",
      logout: "Log out", adminOpen: "Open admin page",
      localNote: "Your account is stored on the Arcadia server. Your session stays active on this device for up to 30 days.",
      recoveryTitle: "Your recovery code",
      recoveryDescription: "Save this code somewhere safe. It is shown only when you create the account. You need it if you do not set a password or forget your password.",
      copyCode: "Copy code", copied: "Recovery code copied.",
      invalidName: "Username must be 3–20 characters and may contain only letters, numbers, _ or -.",
      shortPassword: "Password must be 3–128 characters.",
      emptyCredential: "Enter your password or recovery code.",
      serverUnavailable: "The account service is currently unavailable. Please try again later.",
      databaseMissing: "The account database is not connected to the Arcadia server yet.",
      busy: "Please wait …", logoutFailed: "Log out failed. Please try again.",
      recoveryMissing: "The server did not return a recovery code. Please contact Arcadia support."
    }
  };

  let mode = "login";
  let currentAccount = null;
  let lastApiError = "";
  let freshRecoveryCode = false;
  let loginCredentialMode = "password";
  const PASSWORD_ITERATIONS = 210000;
  const encoder = new TextEncoder();

  function lang() {
    return document.documentElement.lang === "en" ? "en" : "de";
  }
  function t(key) {
    return copy[lang()][key];
  }
  function setNotice(message = "") {
    notice.textContent = message;
  }
  function apiErrorMessage(data, fallback) {
    if (data && data.code === "database_not_configured") return t("databaseMissing");
    return data && typeof data.message === "string" && data.message ? data.message : fallback;
  }
  function updateLanguage() {
    const loggedIn = Boolean(currentAccount);
    openButton.textContent = loggedIn ? currentAccount.username : t("open");
    el("accountTitle").textContent = loggedIn
      ? (lang() === "de" ? "Dein Arcadia-Konto" : "Your Arcadia account")
      : t(mode === "register" ? "registerTitle" : "loginTitle");
    el("accountDescription").textContent = loggedIn
      ? (lang() === "de" ? "Dein Konto ist geräteübergreifend verfügbar." : "Your account is available across devices.")
      : t(mode === "register" ? "registerDescription" : "loginDescription");
    el("accountUsernameLabel").textContent = t("username");
    el("accountPasswordLabel").textContent = t(
      mode === "register" ? "passwordRegister" :
      loginCredentialMode === "password" ? "passwordLogin" : "recoveryLogin"
    );
    usernameInput.placeholder = t("usernamePlaceholder");
    passwordInput.placeholder = t(
      mode === "register" ? "passwordRegisterPlaceholder" :
      loginCredentialMode === "password" ? "passwordLoginPlaceholder" : "recoveryLoginPlaceholder"
    );
    passwordInput.autocomplete = mode === "register" ? "new-password" :
      loginCredentialMode === "password" ? "current-password" : "off";
    el("accountHint").textContent = t(
      mode === "register" ? "registerHint" :
      loginCredentialMode === "password" ? "loginHintPassword" : "loginHintRecovery"
    );
    credentialToggle.hidden = mode === "register";
    credentialToggle.textContent = t(loginCredentialMode === "password" ? "useRecoveryCode" : "usePassword");
    submitButton.textContent = t(mode === "register" ? "register" : "login");
    switchButton.textContent = t(mode === "register" ? "toLogin" : "toRegister");
    el("accountProfileLabel").textContent = t("profileLabel");
    el("accountRememberHint").textContent = t("remember");
    logoutButton.textContent = t("logout");
    adminOpenButton.textContent = t("adminOpen");
    adminOpenButton.hidden = !loggedIn || currentAccount.username.toLowerCase() !== "admin";
    el("accountLocalNote").textContent = t("localNote");
    el("accountRecoveryTitle").textContent = t("recoveryTitle");
    el("accountRecoveryDescription").textContent = t("recoveryDescription");
    copyRecoveryButton.textContent = t("copyCode");
    authView.hidden = loggedIn;
    profileView.hidden = !loggedIn;
    recoveryView.hidden = !loggedIn || !freshRecoveryCode;
    if (loggedIn) el("accountProfileName").textContent = currentAccount.username;
  }

  function showDialog() {
    mode = "login";
    loginCredentialMode = "password";
    setNotice(lastApiError);
    usernameInput.value = "";
    passwordInput.value = "";
    freshRecoveryCode = false;
    recoveryCodeElement.textContent = "";
    updateLanguage();
    if (!dialog.open) dialog.showModal();
  }
  function closeDialog() {
    if (dialog.open) dialog.close();
    freshRecoveryCode = false;
    recoveryCodeElement.textContent = "";
    recoveryView.hidden = true;
  }

  function toBase64Url(bytes) {
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replaceAll("=", "").replaceAll("+", "-").replaceAll("/", "_");
  }

  function fromBase64Url(value) {
    const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
    const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
    const binary = atob(padded);
    return Uint8Array.from(binary, char => char.charCodeAt(0));
  }

  async function derivePasswordVerifier(password, saltBase64Url) {
    if (!window.crypto || !crypto.subtle || !crypto.getRandomValues) throw new Error("CRYPTO_UNAVAILABLE");
    const salt = fromBase64Url(saltBase64Url);
    const material = await crypto.subtle.importKey(
      "raw", encoder.encode(password), { name: "PBKDF2" }, false, ["deriveBits"]
    );
    const bits = await crypto.subtle.deriveBits({
      name: "PBKDF2",
      salt,
      iterations: PASSWORD_ITERATIONS,
      hash: "SHA-256"
    }, material, 256);
    return toBase64Url(new Uint8Array(bits));
  }

  async function requestJson(path, body) {
    const response = await fetch(path, {
      method: body === undefined ? "GET" : "POST",
      credentials: "same-origin",
      headers: body === undefined ? { "Accept": "application/json" } : {
        "Accept": "application/json", "Content-Type": "application/json"
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store"
    });
    let data = {};
    try { data = await response.json(); } catch (_) {}
    if (!response.ok || data.ok === false) {
      const error = new Error(apiErrorMessage(data, t("serverUnavailable")));
      error.status = response.status;
      error.code = data.code || "";
      throw error;
    }
    return data;
  }

  async function submitAuth() {
    const username = usernameInput.value.trim();
    const credential = passwordInput.value;
    if (!/^[A-Za-z0-9_-]{3,20}$/.test(username)) {
      setNotice(t("invalidName"));
      return;
    }
    if (!credential && mode === "login") {
      setNotice(t("emptyCredential"));
      return;
    }
    if (mode === "register" && credential && (credential.length < 3 || credential.length > 128)) {
      setNotice(t("shortPassword"));
      return;
    }

    submitButton.disabled = true;
    switchButton.disabled = true;
    credentialToggle.disabled = true;
    setNotice(t("busy"));
    lastApiError = "";
    try {
      if (mode === "register") {
        let passwordSalt = null;
        let passwordVerifier = null;
        if (credential) {
          if (!window.crypto || !crypto.subtle || !crypto.getRandomValues) throw new Error("CRYPTO_UNAVAILABLE");
          passwordSalt = toBase64Url(crypto.getRandomValues(new Uint8Array(16)));
          passwordVerifier = await derivePasswordVerifier(credential, passwordSalt);
        }
        const data = await requestJson("/api/auth/register", { username, passwordSalt, passwordVerifier });
        currentAccount = data.user;
        passwordInput.value = "";
        usernameInput.value = "";
        if (typeof data.recoveryCode === "string" && data.recoveryCode) {
          freshRecoveryCode = true;
          recoveryCodeElement.textContent = data.recoveryCode;
        } else {
          freshRecoveryCode = false;
          setNotice(t("recoveryMissing"));
        }
        setNotice("");
        updateLanguage();
        if(window.ArcadiaScores)window.ArcadiaScores.setPersonalScores({});
      } else {
        let data;
        if (loginCredentialMode === "password") {
          const challenge = await requestJson("/api/auth/challenge", { username });
          if (!challenge.passwordSalt) throw new Error("PASSWORD_NOT_AVAILABLE");
          const verifier = await derivePasswordVerifier(credential, challenge.passwordSalt);
          data = await requestJson("/api/auth/login", {
            username, credentialType: "password", credential: verifier
          });
        } else {
          data = await requestJson("/api/auth/login", {
            username, credentialType: "recovery", credential
          });
        }
        currentAccount = data.user;
        freshRecoveryCode = false;
        passwordInput.value = "";
        usernameInput.value = "";
        setNotice("");
        updateLanguage();
        if(window.ArcadiaScores)window.ArcadiaScores.refreshPersonalScores(true);
      }
    } catch (error) {
      lastApiError = error.message === "CRYPTO_UNAVAILABLE" ? t("cryptoError") :
        error.message === "PASSWORD_NOT_AVAILABLE" ? t("passwordUnavailable") :
        (error.message || t("serverUnavailable"));
      setNotice(lastApiError);
    } finally {
      submitButton.disabled = false;
      switchButton.disabled = false;
      credentialToggle.disabled = false;
    }
  }

  async function restoreSession() {
    try {
      const data = await requestJson("/api/auth/me");
      currentAccount = data.user || null;
      lastApiError = "";
      if(window.ArcadiaScores)window.ArcadiaScores.setPersonalScores(data.user?(data.scores||{}):null);
    } catch (error) {
      currentAccount = null;
      lastApiError = error.message || t("serverUnavailable");
    }
    updateLanguage();
  }

  async function logout() {
    logoutButton.disabled = true;
    try {
      await requestJson("/api/auth/logout", {});
      currentAccount = null;
      if(window.ArcadiaScores)window.ArcadiaScores.setPersonalScores(null);
      freshRecoveryCode = false;
      recoveryCodeElement.textContent = "";
      setNotice("");
      updateLanguage();
      closeDialog();
    } catch (error) {
      setNotice(error.message || t("logoutFailed"));
    } finally {
      logoutButton.disabled = false;
    }
  }

  async function copyRecoveryCode() {
    const code = recoveryCodeElement.textContent;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      copyRecoveryButton.textContent = t("copied");
    } catch (_) {
      const range = document.createRange();
      range.selectNodeContents(recoveryCodeElement);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copyRecoveryButton.textContent = t("copied");
    }
  }

  openButton.addEventListener("click", showDialog);
  closeButton.addEventListener("click", closeDialog);
  dialog.addEventListener("click", event => {
    if (event.target === dialog) closeDialog();
  });
  switchButton.addEventListener("click", () => {
    mode = mode === "login" ? "register" : "login";
    loginCredentialMode = "password";
    usernameInput.value = "";
    passwordInput.value = "";
    setNotice("");
    updateLanguage();
  });
  credentialToggle.addEventListener("click", () => {
    loginCredentialMode = loginCredentialMode === "password" ? "recovery" : "password";
    passwordInput.value = "";
    setNotice("");
    updateLanguage();
    passwordInput.focus();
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
  logoutButton.addEventListener("click", logout);
  adminOpenButton.addEventListener("click", () => {
    if (currentAccount && currentAccount.username.toLowerCase() === "admin") {
      window.location.assign("/admin");
    }
  });
  copyRecoveryButton.addEventListener("click", copyRecoveryCode);
  el("languageToggle").addEventListener("click", updateLanguage);

  updateLanguage();
  restoreSession();
})();