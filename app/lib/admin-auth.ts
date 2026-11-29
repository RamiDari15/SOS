/**
 * Sign-in for the content editor at /admin (Decap CMS). Two ways, either or both can be switched on:
 *
 * A) PASSWORD (simplest for a non-technical owner)
 *   ADMIN_PASSWORD       the password the owner types (at least 12 characters)
 *   ADMIN_GITHUB_TOKEN   a GitHub fine-grained token limited to this one repository with
 *                        "Contents: Read and write". After the right password is typed it is handed to
 *                        the editor in the owner's browser, so the editor can save. Changes are saved
 *                        under the GitHub account that made the token.
 *   Change the password: edit ADMIN_PASSWORD in Vercel and redeploy. Everyone is signed out
 *   the next time they sign in; to cut off a stolen sign-in at once, also replace the token.
 *
 * B) GITHUB ACCOUNT (each editor uses their own GitHub login)
 *
 * Decap opens a popup at /api/admin-auth, which sends the person to GitHub to approve.
 * GitHub returns to /api/admin-auth/callback with a code, which is swapped for an access
 * token and handed back to the /admin window. The token never leaves the browser of the
 * person signing in, and GitHub only lets them save if they have write access to the repo.
 *
 * Needs two environment variables (Vercel -> Project -> Settings -> Environment Variables):
 *   GITHUB_OAUTH_CLIENT_ID      from a GitHub OAuth App
 *   GITHUB_OAUTH_CLIENT_SECRET  from the same OAuth App
 * The OAuth App's "Authorization callback URL" must be https://<site>/api/admin-auth/callback.
 */

const htmlHeaders = { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-frame-options": "DENY" };

export const STATE_COOKIE = "sos_admin_oauth_state";
export const CALLBACK_PATH = "/api/admin-auth/callback";

const readEnv = () => (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};

export const MIN_PASSWORD_LENGTH = 12;

/** Password sign-in settings, or null when they are missing. `tooShort` means ADMIN_PASSWORD is set but weak. */
export function passwordEnv() {
  const env = readEnv();
  const password = env.ADMIN_PASSWORD ?? "";
  const token = env.ADMIN_GITHUB_TOKEN?.trim();
  if (!password || !token) return null;
  return { password, token, tooShort: password.length < MIN_PASSWORD_LENGTH };
}

/** Compares two strings in constant time (via SHA-256), so response timing reveals nothing about the password. */
export async function sameSecret(given: string, expected: string) {
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([given, expected].map(v => crypto.subtle.digest("SHA-256", enc.encode(v))));
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

// Slows down password guessing: after 5 wrong tries from one address, that address waits 15 minutes.
// (Kept in memory, so it is per server instance; the long password is the real protection.)
const failures = new Map<string, { count: number; until: number }>();
const MAX_TRIES = 5;
const LOCK_MS = 15 * 60 * 1000;

export function clientAddress(request: Request) {
  return request.headers.get("cf-connecting-ip") ?? request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export function isLockedOut(ip: string) {
  const entry = failures.get(ip);
  if (!entry) return false;
  if (entry.until && entry.until < Date.now()) { failures.delete(ip); return false; }
  return entry.count >= MAX_TRIES;
}

export function recordFailure(ip: string) {
  const entry = failures.get(ip) ?? { count: 0, until: 0 };
  entry.count += 1;
  entry.until = Date.now() + LOCK_MS;
  failures.set(ip, entry);
  if (failures.size > 5000) failures.delete(failures.keys().next().value!);
}

export const clearFailures = (ip: string) => failures.delete(ip);

const esc = (v: string) => v.replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!);

/** The password box shown in the sign-in popup. */
export function passwordPage({ error, githubToo }: { error?: string; githubToo: boolean }) {
  return new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Sign in · SOS website editor</title>
<style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#f3f0ea;color:#1b1c1a;margin:0;display:grid;place-items:center;min-height:100vh;padding:24px;box-sizing:border-box}main{background:#fff;border-top:6px solid #36592c;padding:32px;max-width:380px;width:100%;box-shadow:0 10px 30px rgba(0,0,0,.08)}h1{font-size:22px;margin:0 0 6px}p{line-height:1.5;margin:0 0 18px;color:#444}label{display:block;font-weight:600;margin-bottom:6px}input{width:100%;box-sizing:border-box;font:inherit;font-size:18px;padding:12px;border:2px solid #bbb;border-radius:6px}input:focus{outline:3px solid #36592c;border-color:#36592c}button{margin-top:16px;width:100%;font:inherit;font-weight:700;font-size:17px;padding:13px;border:0;border-radius:6px;background:#36592c;color:#fff;cursor:pointer}.err{background:#fbe9ea;color:#8c0011;padding:10px 12px;border-radius:6px;font-weight:600}.alt{margin-top:18px;font-size:14px;text-align:center}.alt a{color:#36592c}</style>
<main><h1>SOS website editor</h1><p>Type the editor password to sign in.</p>${error ? `<p class="err" role="alert">${esc(error)}</p>` : ""}
<form method="post" action="/api/admin-auth"><label for="pw">Password</label><input id="pw" name="password" type="password" autocomplete="current-password" required autofocus><button type="submit">Sign in</button></form>
${githubToo ? `<p class="alt">Have a GitHub account with access? <a href="/api/admin-auth?github=1">Sign in with GitHub instead</a></p>` : ""}</main></html>`,
    { status: error ? 401 : 200, headers: htmlHeaders },
  );
}

export function oauthEnv() {
  const env = readEnv();
  const clientId = env.GITHUB_OAUTH_CLIENT_ID?.trim();
  const clientSecret = env.GITHUB_OAUTH_CLIENT_SECRET?.trim();
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

export function readCookie(request: Request, name: string) {
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}


/** A small page shown in the sign-in popup when something is wrong. */
export function errorPage(message: string, status = 400) {
  const safe = message.replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!);
  return new Response(
    `<!doctype html><meta charset="utf-8"><title>Sign-in problem</title><body style="font-family:system-ui;padding:24px;max-width:520px"><h1 style="font-size:20px">Sign-in did not work</h1><p>${safe}</p><p>Close this window and try again. If it keeps happening, send this message to the site developer.</p></body>`,
    { status, headers: htmlHeaders },
  );
}

/**
 * The popup page that hands the result back to the /admin window, using Decap's
 * postMessage handshake. It only answers a window on this same site.
 */
export function handoffPage(result: { token: string } | { error: string }) {
  const message = "token" in result
    ? `authorization:github:success:${JSON.stringify({ token: result.token, provider: "github" })}`
    : `authorization:github:error:${JSON.stringify({ message: result.error })}`;
  const literal = JSON.stringify(message).replace(/</g, "\\u003c");
  return new Response(
    `<!doctype html><meta charset="utf-8"><title>Signing in…</title><body style="font-family:system-ui;padding:24px">Signing in… you can close this window if it stays open.<script>
(function () {
  var message = ${literal};
  if (!window.opener) { document.body.textContent = "Open the editor at /admin and sign in from there."; return; }
  function reply(event) {
    if (event.origin !== window.location.origin) return;
    window.removeEventListener("message", reply);
    window.opener.postMessage(message, event.origin);
  }
  window.addEventListener("message", reply);
  window.opener.postMessage("authorizing:github", window.location.origin);
})();
</script></body>`,
    { headers: htmlHeaders },
  );
}
