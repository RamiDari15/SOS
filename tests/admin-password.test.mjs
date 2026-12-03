import assert from "node:assert/strict";
import { generateKeyPairSync, verify } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { editorGit } from "../app/lib/admin-git.ts";
import { finishAdminSignIn, startAdminSignIn } from "../app/lib/admin-auth.ts";
import { closeEditorSession, editorSessionStatus, openEditorSession } from "../app/lib/admin-session.ts";

const origin = "https://sos.example.com";
const password = "test only, not a real password";
const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048,
  privateKeyEncoding: { type: "pkcs1", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
const testEnv = { SOS_ADMIN_MODE: "password", SOS_ADMIN_ORIGIN: origin, SOS_ADMIN_PASSWORD: password,
  SOS_ADMIN_SESSION_SECRET: "this is a test key at least 32 bytes", SOS_GITHUB_APP_ID: "123",
  SOS_GITHUB_INSTALLATION_ID: "456", SOS_GITHUB_APP_PRIVATE_KEY: privateKey };

function setup(t, overrides = {}) {
  const values = { ...testEnv, ...overrides };
  for (const [key, value] of Object.entries(values)) {
    const previous = process.env[key];
    if (value === undefined) delete process.env[key]; else process.env[key] = value;
    t.after(() => {
      if (previous === undefined) delete process.env[key]; else process.env[key] = previous;
    });
  }
}

function sessionReq({ value = password, requestOrigin = origin, method = "POST", cookie, host = origin } = {}) {
  return new Request(host + "/api/admin-session", { method, headers: { origin: requestOrigin,
    ...(cookie ? { cookie } : {}), "content-type": "application/json" },
    body: method === "POST" ? JSON.stringify({ password: value }) : undefined });
}

async function login() {
  const res = await openEditorSession(sessionReq());
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { signedIn: true });
  const cookie = res.headers.get("set-cookie");
  assert.match(cookie, /^__Host-sos_editor=.*Path=\/; Max-Age=14400; Secure; HttpOnly; SameSite=Strict$/);
  return cookie.split(";")[0];
}

const repo = "/repos/RamiDari15/SOS";
function request(path, { cookie, method = "GET", body, requestOrigin = origin, marker = "sos-editor-cookie" } = {}) {
  return new Request(origin + "/api/admin-git" + path, { method,
    headers: { authorization: "token " + marker, origin: requestOrigin,
      ...(cookie ? { cookie } : {}), "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body) });
}

test("password mode is opt-in and incomplete or wrong-host setup issues no session", async t => {
  setup(t, { SOS_ADMIN_MODE: undefined });
  assert.deepEqual(await editorSessionStatus(sessionReq({ method: "GET" })).json(), { mode: "github" });
  assert.equal((await openEditorSession(sessionReq())).status, 503);
  process.env.SOS_ADMIN_MODE = "password";
  assert.equal((await openEditorSession(sessionReq({ host: "https://preview.example.com" }))).status, 503);
  delete process.env.SOS_GITHUB_APP_PRIVATE_KEY;
  assert.equal((await openEditorSession(sessionReq())).status, 503);
});

test("correct password uses a same-origin, expiring HTTP-only cookie; sign-out clears it", async t => {
  setup(t);
  assert.equal((await openEditorSession(sessionReq({ value: "wrong" }))).status, 401);
  assert.equal((await openEditorSession(sessionReq({ requestOrigin: "https://other.example.com" }))).status, 403);
  assert.equal((await startAdminSignIn(new Request(origin + "/api/admin-auth"))).status, 403);
  assert.equal((await finishAdminSignIn(new Request(origin + "/api/admin-auth/callback"))).status, 403);
  const cookie = await login();
  assert.equal((await editorSessionStatus(sessionReq({ method: "GET", cookie })).json()).signedIn, true);
  const tampered = cookie.slice(0, -1) + (cookie.endsWith("A") ? "B" : "A");
  assert.equal((await editorSessionStatus(sessionReq({ method: "GET", cookie: tampered })).json()).signedIn, false);
  assert.equal((await editorSessionStatus(sessionReq({ method: "GET", cookie: cookie + "; " + cookie })).json()).signedIn, false);
  assert.equal(closeEditorSession(sessionReq({ method: "DELETE", requestOrigin: "https://other.example.com" })).status, 403);
  assert.match(closeEditorSession(sessionReq({ method: "DELETE", cookie })).headers.get("set-cookie"), /Max-Age=0/);
  t.mock.method(Date, "now", () => new Date().getTime() + 5 * 60 * 60 * 1000);
  assert.equal((await editorSessionStatus(sessionReq({ method: "GET", cookie })).json()).signedIn, false);
});

test("the marker is not an API credential, and other repos, branches, and origins are blocked", async t => {
  setup(t);
  t.mock.method(globalThis, "fetch", () => { throw new Error("Must not reach GitHub"); });
  const cookie = await login();
  assert.equal((await editorGit(request("/user"))).status, 401);
  assert.equal((await editorGit(request("/user", { cookie, marker: "other" }))).status, 401);
  const response = await editorGit(request("/user", { cookie }));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), { id: 0, login: "sos-editor", name: "SOS Editor", avatar_url: "/favicon.svg" });
  assert.equal((await editorGit(request("/repos/RamiDari15/another-repo", { cookie }))).status, 404);
  assert.equal((await editorGit(request(repo + "/git/refs/heads/other", { method: "PATCH", cookie, body: {} }))).status, 403);
  assert.equal((await editorGit(request(repo + "/git/blobs", { method: "POST", cookie, body: {}, requestOrigin: "https://elsewhere.example.com" }))).status, 403);
});

test("the Decap publishing flow signs an SOS-only installation request and validates the tree before updating main", async t => {
  setup(t);
  const cookie = await login();
  const sha = digit => digit.repeat(40);
  const base = sha("1"), oldTree = sha("2"), newTree = sha("3"), head = sha("4"),
    newJSON = sha("5"), newPhoto = sha("6"), oldJSON = sha("7"), code = sha("9");
  const appToken = "ghs_mock_installation_token";
  const calls = [];
  const blob = (path, sha, mode = "100644") => ({ path, sha, mode, type: "blob" });
  const home = "content/pages/home.json", media = "public/uploads/community.jpg", appFile = "app/page.tsx";
  const previous = [blob(home, oldJSON), blob(appFile, code)];
  let current = [blob(home, newJSON), blob(media, newPhoto), blob(appFile, code)];
  let parent = base;
  let truncated = false;
  let photo = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
  const send = (part, method = "GET", body) => editorGit(request(repo + part, { cookie, method, body }));
  t.mock.method(globalThis, "fetch", async (url, init) => {
    const { pathname, search } = new URL(url);
    calls.push({ pathname, method: init.method });
    const body = init.body && JSON.parse(init.body);
    assert.equal(new URL(url).origin, "https://api.github.com");
    assert.equal(init.redirect, "error");
    if (pathname === "/app/installations/456/access_tokens") {
      const [header, claims, signature] = init.headers.authorization.slice("Bearer ".length).split(".");
      assert.equal(verify("RSA-SHA256", Buffer.from(header + "." + claims), publicKey, Buffer.from(signature, "base64url")), true);
      assert.equal(JSON.parse(Buffer.from(claims, "base64url")).iss, "123");
      assert.deepEqual(body, { repositories: ["SOS"], permissions: { contents: "write" } });
      return Response.json({ token: appToken, repositories: [{ full_name: "RamiDari15/SOS" }],
        permissions: { contents: "write" }, expires_at: new Date(Date.now() + 3_600_000).toISOString() }, { status: 201 });
    }
    assert.equal(init.headers.authorization, `Bearer ${appToken}`);
    assert.ok(pathname.startsWith(repo));
    if (pathname === repo) return Response.json({ id: 1 });
    if (pathname === repo + "/branches/main") return Response.json({ commit: { sha: base, commit: { tree: { sha: oldTree } } } });
    if (pathname === repo + "/git/trees/main:content%2Fpages") return Response.json({ tree: [blob("home.json", oldJSON)] });
    if (pathname === repo + "/git/blobs" && init.method === "POST") return Response.json({ sha: newJSON }, { status: 201 });
    if (pathname === repo + "/git/trees" && init.method === "POST") return Response.json({ sha: newTree }, { status: 201 });
    if (pathname === repo + "/git/commits" && init.method === "POST") {
      assert.equal("author" in body, false);
      return Response.json({ sha: head }, { status: 201 });
    }
    if (pathname === repo + "/git/commits/" + head) return Response.json({ tree: { sha: newTree }, parents: [{ sha: parent }] });
    if (pathname === repo + "/git/trees/" + oldTree && search === "?recursive=1") return Response.json({ tree: previous, truncated: false });
    if (pathname === repo + "/git/trees/" + newTree && search === "?recursive=1") return Response.json({ tree: current, truncated });
    if (pathname === repo + "/git/blobs/" + newJSON) return Response.json({ content: Buffer.from('{"intro":"Updated"}').toString("base64"), encoding: "base64" });
    if (pathname === repo + "/git/blobs/" + newPhoto) return Response.json({ content: photo.toString("base64"), encoding: "base64" });
    if (pathname === repo + "/git/refs/heads/main" && init.method === "PATCH") {
      assert.deepEqual(body, { sha: head, force: false });
      return Response.json({ object: { sha: head } });
    }
    throw Error(`Unexpected call: ${init.method} ${url}`);
  });
  const repoResponse = await send("");
  assert.equal(repoResponse.status, 200);
  assert.doesNotMatch(await repoResponse.text(), /ghs_|installation_token/);
  assert.equal((await send("/git/trees/main:content%2Fpages")).status, 200);
  assert.equal((await send("/git/blobs", "POST", { content: "e30=", encoding: "base64" })).status, 201);
  assert.equal((await send("/git/trees", "POST", { base_tree: base, tree: current.slice(0, 2) })).status, 201);
  assert.equal((await send("/git/trees", "POST", { base_tree: base, tree: [blob("public/uploads/demo.svg", newPhoto)] })).status, 403);
  assert.equal((await send("/git/commits", "POST", { message: "Content: update pages", tree: newTree, parents: [base], author: {} })).status, 201);
  assert.equal((await send("/git/refs/heads/main", "PATCH", { sha: head, force: false })).status, 200);
  current = [blob(home, newJSON), blob(appFile, newJSON)];
  assert.equal((await send("/git/refs/heads/main", "PATCH", { sha: head, force: false })).status, 403);
  current = [blob(home, newJSON), blob(media, newPhoto, "120000"), blob(appFile, code)];
  assert.equal((await send("/git/refs/heads/main", "PATCH", { sha: head, force: false })).status, 422);
  current = [blob(home, newJSON), blob(media, newPhoto), blob(appFile, code)];
  photo = Buffer.from("<html>not a photo</html>");
  assert.equal((await send("/git/refs/heads/main", "PATCH", { sha: head, force: false })).status, 422);
  parent = sha("8");
  assert.equal((await send("/git/refs/heads/main", "PATCH", { sha: head, force: false })).status, 409);
  parent = base;
  truncated = true;
  assert.equal((await send("/git/refs/heads/main", "PATCH", { sha: head, force: false })).status, 502);
  assert.equal(calls.filter(call => call.method === "PATCH").length, 1);
});

test("every configured editor file is accepted by the server's tree step", async t => {
  setup(t);
  const cookie = await login();
  const config = readFileSync(new URL("../public/admin/config.yml", import.meta.url), "utf8");
  const paths = [...config.matchAll(/^\s+file: (content\/[^\s]+\.json)$/gm)].map(m => m[1]);
  assert.equal(paths.length, 28);
  const hash = "7".repeat(40);
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (url.endsWith("access_tokens")) return Response.json({
      token: "ghs_mock", repositories: [{ full_name: "RamiDari15/SOS" }], permissions: { contents: "write" },
    });
    assert.equal(JSON.parse(init.body).tree.length, paths.length);
    return Response.json({ sha: hash }, { status: 201 });
  });
  const response = await editorGit(request(repo + "/git/trees", { method: "POST", cookie,
    body: { base_tree: hash, tree: paths.map(path => ({ path, sha: hash, mode: "100644", type: "blob" })) } }));
  assert.equal(response.status, 201);
});

test("the password form starts in place and never passes the password to Decap", async () => {
  const script = readFileSync(new URL("../public/admin/editor.js", import.meta.url), "utf8");
  const elements = {};
  let submit;
  const button = {};
  for (const id of ["editor-entry", "editor-password-form", "editor-password", "editor-status", "editor-bootstrap"]) {
    elements[id] = { hidden: true, value: password, querySelector: () => button,
      addEventListener: (event, listener) => { assert.equal(event, "submit"); submit = listener; },
      dataset: { cmsSrc: "https://unpkg.com/decap-cms@3.16.3/dist/decap-cms.js" },
      remove() {} };
  }
  class Storage {
    value = null;
    setItem(_name, value) { this.value = value; }
    getItem() { return this.value; }
    removeItem() { this.value = null; }
  }
  let cmsConfig;
  const window = { location: { origin, protocol: "https:" }, localStorage: new Storage(),
    CMS: { init: ({ config }) => { cmsConfig = config; } },
    fetch: async (path, options) => {
      assert.equal(path, "/api/admin-session");
      if (options.method === "POST") {
        assert.deepEqual(JSON.parse(options.body), { password });
        return Response.json({ signedIn: true });
      }
      return Response.json({ signedIn: false, mode: "password", configured: true });
    },
  };
  await runInNewContext(script, { window, Storage, document: {
    getElementById: id => elements[id], createElement: () => ({}), head: {
      appendChild: script => { assert.match(script.src, /decap-cms@3\.16\.3/); script.onload(); },
    },
  } });
  assert.equal(elements["editor-password-form"].hidden, false);
  assert.equal(cmsConfig, undefined);
  await submit({ preventDefault() {} });
  assert.equal(elements["editor-password"].value, "");
  assert.equal(cmsConfig.backend.api_root, origin + "/api/admin-git");
  assert.deepEqual(JSON.parse(window.localStorage.value), { backendName: "github", token: "sos-editor-cookie" });
});
