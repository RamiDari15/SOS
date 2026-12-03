import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { finishAdminSignIn, startAdminSignIn } from "../app/lib/admin-auth.ts";

const origin = "https://sos.example.com";
const callback = `${origin}/api/admin-auth/callback`;
const clientId = "Iv1.sos-test";
const clientSecret = "local-test-secret";
const initialToken = "ghu_TestInitialToken";
const scopedToken = "ghu_TestScopedToken";
const config = { GITHUB_APP_CLIENT_ID: clientId, GITHUB_APP_CLIENT_SECRET: clientSecret, SOS_ADMIN_ORIGIN: origin };

test("the production editor clears only cached legacy sessions before Decap starts", () => {
  const bootstrap = readFileSync(new URL("../public/admin/session.js", import.meta.url), "utf8");
  const key = "decap-cms-user";
  function after(token, protocol = "https:") {
    const values = new Map([[key, JSON.stringify({ token })], ["other-preference", "untouched"]]);
    const removeItem = (name) => values.delete(name);
    runInNewContext(bootstrap, { window: { location: { protocol }, localStorage: { getItem: (name) => values.get(name), removeItem } } });
    assert.equal(values.get("other-preference"), "untouched");
    return values.has(key);
  }
  assert.equal(after("gho_LegacyOAuth"), false);
  assert.equal(after("github_pat_LegacyPasswordFlow"), false);
  assert.equal(after(scopedToken), true);
  assert.equal(after(undefined, "http:"), true);
});

function setConfig(t, overrides = {}) {
  for (const [key, value] of Object.entries({ ...config, ...overrides })) {
    const previous = process.env[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
    t.after(() => {
      if (previous === undefined) delete process.env[key];
      else process.env[key] = previous;
    });
  }
}

async function flow() {
  const auth = await startAdminSignIn(new Request(`${origin}/api/admin-auth?provider=github&scope=repo`));
  assert.equal(auth.status, 302);
  const redirect = new URL(auth.headers.get("location"));
  const cookie = auth.headers.get("set-cookie");
  const verifier = cookie.split(";", 1)[0].split(".").at(-1);
  const request = new Request(`${callback}?code=test-code&state=${redirect.searchParams.get("state")}`, {
    headers: { cookie: cookie.split(";", 1)[0] },
  });
  return { redirect, cookie, verifier, request };
}

function github(t, { initial = initialToken, scoped = scopedToken, scopeStatus = 200, push = true } = {}) {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    calls.push({ url, init });
    if (url === "https://github.com/login/oauth/access_token") return Response.json({ access_token: initial });
    if (url === `https://api.github.com/applications/${clientId}/token/scoped`) return Response.json({ token: scoped }, { status: scopeStatus });
    if (url === "https://api.github.com/repos/RamiDari15/SOS") return Response.json({ permissions: { push } });
    throw new Error("Unexpected GitHub endpoint");
  });
  return calls;
}

test("legacy OAuth credentials never enable sign-in", async (t) => {
  setConfig(t, { GITHUB_APP_CLIENT_ID: undefined, GITHUB_OAUTH_CLIENT_ID: "legacy", GITHUB_OAUTH_CLIENT_SECRET: "legacy" });
  const response = await startAdminSignIn(new Request(`${origin}/api/admin-auth`));
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("location"), null);
});

test("authorization uses a fixed callback and PKCE, ignoring Decap's broad scope", async (t) => {
  setConfig(t);
  const { redirect, cookie, verifier } = await flow();
  assert.equal(redirect.origin + redirect.pathname, "https://github.com/login/oauth/authorize");
  assert.equal(redirect.searchParams.get("redirect_uri"), callback);
  assert.equal(redirect.searchParams.has("scope"), false);
  assert.equal(redirect.searchParams.get("code_challenge_method"), "S256");
  assert.equal(redirect.searchParams.get("code_challenge"), createHash("sha256").update(verifier).digest("base64url"));
  assert.match(cookie, /HttpOnly; SameSite=Lax; Secure/);
  assert.equal((await startAdminSignIn(new Request("https://preview.example.com/api/admin-auth"))).status, 400);
});

test("a callback with missing or invalid state or the wrong origin cannot exchange a code", async (t) => {
  setConfig(t);
  const calls = github(t);
  const { request, cookie } = await flow();
  assert.equal((await finishAdminSignIn(new Request(`${callback}?code=test-code`))).status, 400);
  assert.equal((await finishAdminSignIn(new Request(`${callback}?code=test-code&state=invalid`, { headers: { cookie } }))).status, 400);
  assert.equal((await finishAdminSignIn(new Request(request.url.replace(origin, "https://preview.example.com"), { headers: request.headers }))).status, 400);
  assert.equal(calls.length, 0);
});

test("only the scoped user token for SOS reaches Decap after the write-access check", async (t) => {
  setConfig(t);
  const calls = github(t);
  const { request, verifier } = await flow();
  const result = await finishAdminSignIn(request);
  const html = await result.text();
  assert.equal(calls.length, 3);
  assert.equal(JSON.parse(calls[0].init.body).code_verifier, verifier);
  assert.deepEqual(JSON.parse(calls[1].init.body), {
    access_token: initialToken, target: "RamiDari15", repositories: ["SOS"],
    permissions: { contents: "write", metadata: "read" },
  });
  assert.equal(calls[2].init.headers.authorization, `Bearer ${scopedToken}`);
  assert.match(html, /authorization:github:success:/);
  assert.ok(html.includes(scopedToken));
  assert.ok(!html.includes(initialToken) && !html.includes(clientSecret));
  assert.match(result.headers.get("set-cookie"), /Max-Age=0/);
  assert.equal(result.headers.get("cache-control"), "no-store");
});

for (const [failure, settings, total] of [
  ["legacy OAuth token", { initial: "gho_LegacyToken" }, 1],
  ["failed scoping", { scopeStatus: 403 }, 2],
  ["unscoped token reissued", { scoped: initialToken }, 2],
  ["read-only account", { push: false }, 3],
]) {
  test(`login fails closed on ${failure}`, async (t) => {
    setConfig(t);
    const calls = github(t, settings);
    const { request } = await flow();
    const html = await (await finishAdminSignIn(request)).text();
    assert.match(html, /authorization:github:error:/);
    assert.doesNotMatch(html, /authorization:github:success:|ghu_|gho_/);
    assert.equal(calls.length, total);
  });
}
