# Arcadia account backend setup

Arcadia's real accounts use a Cloudflare Worker and a Cloudflare D1 database.
The account API uses HttpOnly, Secure, SameSite=Lax session cookies. Passwords
and one-time recovery codes are stored only as PBKDF2 hashes. Raw session tokens
are not stored in D1.

## Provision the database

1. In Cloudflare, open **Workers & Pages → D1 SQL Database** and create a database named `arcadia-accounts`.
2. Choose the European Union jurisdiction if that option is available and appropriate for your account.
3. Copy the database UUID.
4. Keep the database UUID. The Worker creates its required tables automatically on the first API request, so no SQL import is needed.

## Connect the existing Worker

The existing Worker project is named `arcadia`. Keep that project and its existing hostname.
In `wrangler.jsonc`, configure:
- `main`: `./_worker.js`
- `assets.directory`: `.`
- `assets.binding`: `ASSETS`
- `assets.run_worker_first`: `["/api/*"]`
- a D1 binding named `DB`, with database name `arcadia-accounts` and the UUID from step 3.

Deploy the existing `arcadia` Worker from its connected GitHub repository.

## Account behavior

- Username: 3–20 ASCII letters, numbers, underscores, or hyphens.
- Password: optional; if set, at least 8 characters.
- Every account gets a one-time recovery code. It is the only way to sign in on another device when no password was set, and it can also be used as a backup credential if a password was set. Show and save it when creating the account.
- Sessions last 30 days per device and are stored as HttpOnly cookies.
- The previous browser-only accounts are not automatically migrated. They were never stored on a server.

Never publish database credentials or private keys in browser code.
