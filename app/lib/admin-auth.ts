/** Decap's GitHub App sign-in. Only the repository-scoped user token reaches the editor. */
import { passwordMode } from "./admin-session.ts";

const STATE_COOKIE = "sos_admin_app_state";
const COOKIE_PATH = "/api/admin-auth";
const CALLBACK_PATH = `${COOKIE_PATH}/callback`;
const OWNER = "RamiDari15";
const REPO = "SOS";
const GITHUB_API = "https://api.github.com";
const GITHUB_API_HEADERS = { accept: "application/vnd.github+json", "x-github-api-version": "2026-03-10" };
const htmlHeaders = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-store",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
};

type AdminConfig = { clientId: string; clientSecret: string; origin: string };

function githubAppConfig(): AdminConfig | null {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  const clientId = env.GITHUB_APP_CLIENT_ID?.trim();
  const clientSecret = env.GITHUB_APP_CLIENT_SECRET?.trim();
  const origin = env.SOS_ADMIN_ORIGIN?.trim();
  if (!clientId || !clientSecret || !origin) return null;

  try {
    const url = new URL(origin);
    if (url.protocol !== "https:" || origin !== url.origin) return null;
    return { clientId, clientSecret, origin };
  } catch {
    return null;
  }
}

function randomHex() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function flowCookie(value: string, maxAge: number) {
  return `${STATE_COOKIE}=${value}; Path=${COOKIE_PATH}; Max-Age=${maxAge}; HttpOnly; SameSite=Lax; Secure`;
}

function readFlow(request: Request) {
  const prefix = `${STATE_COOKIE}=`;
  const cookie = request.headers.get("cookie")?.split(/;\s*/).find((part) => part.startsWith(prefix));
  const value = cookie?.slice(prefix.length) ?? "";
  if (!/^[a-f0-9]{64}\.[a-f0-9]{64}$/.test(value)) return null;
  const [state, verifier] = value.split(".");
  return { state, verifier };
}

export async function startAdminSignIn(request: Request) {
  if (passwordMode()) return errorPage("Go to /admin and sign in with the editor password.", 403);
  const config = githubAppConfig();
  if (!config) return errorPage("The editor's SOS-only GitHub sign-in is not configured (GITHUB_APP_CLIENT_ID, GITHUB_APP_CLIENT_SECRET, SOS_ADMIN_ORIGIN).", 503);
  if (new URL(request.url).origin !== config.origin) return errorPage("Open the editor from its production website address.");

  const state = randomHex();
  const verifier = randomHex();
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  const challenge = btoa(String.fromCharCode(...digest)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const authorize = new URL("https://github.com/login/oauth/authorize");
  authorize.searchParams.set("client_id", config.clientId);
  authorize.searchParams.set("redirect_uri", `${config.origin}${CALLBACK_PATH}`);
  authorize.searchParams.set("state", state);
  authorize.searchParams.set("code_challenge", challenge);
  authorize.searchParams.set("code_challenge_method", "S256");
  // Ignore the legacy OAuth scope sent by Decap; GitHub App permissions apply instead.
  return new Response(null, { status: 302, headers: {
    location: authorize.href,
    "set-cookie": flowCookie(`${state}.${verifier}`, 600),
    "cache-control": "no-store",
    "referrer-policy": "no-referrer",
  } });
}

function isGitHubAppUserToken(value: unknown): value is string {
  return typeof value === "string" && /^ghu_[A-Za-z0-9]+$/.test(value);
}

export async function finishAdminSignIn(request: Request) {
  if (passwordMode()) return errorPage("Go to /admin and sign in with the editor password.", 403);
  const config = githubAppConfig();
  if (!config) return errorPage("The editor's SOS-only GitHub sign-in is not configured.", 503);
  const url = new URL(request.url);
  if (url.origin !== config.origin) return errorPage("Open the editor from its production website address.");
  const flow = readFlow(request);
  if (!flow || flow.state !== url.searchParams.get("state")) return errorPage("This sign-in link expired or was opened in a different browser.");

  const complete = (result: { token: string } | { error: string }) => {
    const response = handoffPage(result);
    response.headers.set("set-cookie", flowCookie("", 0));
    return response;
  };
  const code = url.searchParams.get("code");
  if (url.searchParams.has("error") || !code) return complete({ error: "GitHub sign-in was not completed." });

  try {
    const exchange = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify({ client_id: config.clientId, client_secret: config.clientSecret, code,
        code_verifier: flow.verifier, redirect_uri: `${config.origin}${CALLBACK_PATH}` }),
    });
    if (!exchange.ok) return complete({ error: "GitHub could not complete sign-in. Please try again." });
    const { access_token: token } = await exchange.json();
    if (!isGitHubAppUserToken(token)) return complete({ error: "GitHub did not issue a GitHub App user token." });

    const scoped = await fetch(`${GITHUB_API}/applications/${encodeURIComponent(config.clientId)}/token/scoped`, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { ...GITHUB_API_HEADERS, "content-type": "application/json",
        authorization: `Basic ${btoa(`${config.clientId}:${config.clientSecret}`)}` },
      body: JSON.stringify({ access_token: token, target: OWNER, repositories: [REPO],
        permissions: { contents: "write", metadata: "read" } }),
    });
    if (!scoped.ok) return complete({ error: "Could not limit GitHub access to SOS. Ask the site owner to check the app installation and your SOS write access." });
    const { token: editorToken } = await scoped.json();
    if (!isGitHubAppUserToken(editorToken) || editorToken === token) {
      return complete({ error: "GitHub did not issue a separate SOS-only token. No editor access was granted." });
    }

    const repo = await fetch(`${GITHUB_API}/repos/${OWNER}/${REPO}`, {
      redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { ...GITHUB_API_HEADERS, authorization: `Bearer ${editorToken}` },
    });
    if (!repo.ok || (await repo.json()).permissions?.push !== true) {
      return complete({ error: "Your GitHub account needs write access to the SOS repository before you can use the editor." });
    }
    return complete({ token: editorToken });
  } catch {
    return complete({ error: "Could not complete the SOS-only GitHub sign-in. Please try again." });
  }
}

/** A small page shown in the sign-in popup when something is wrong. */
function errorPage(message: string, status = 400) {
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
function handoffPage(result: { token: string } | { error: string }) {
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
    if (event.origin !== window.location.origin || event.source !== window.opener) return;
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
