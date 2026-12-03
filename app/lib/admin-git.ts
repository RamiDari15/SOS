import { createPrivateKey, sign } from "node:crypto";
import { ADMIN_HEADERS, EDITOR_MARKER, editorResponse, hasEditorSession, passwordSettings, readEditorJSON } from "./admin-session.ts";

const OWNER = "RamiDari15";
const REPO = "SOS";
const ROOT = `/repos/${OWNER}/${REPO}`;
const API = "https://api.github.com";
const SHA = /^[a-f0-9]{40}$/;
const MAX_MEDIA = 3 * 1024 * 1024;
const contentPaths = new Set([
  ...["home", "about", "our-work", "campaigns", "chapters", "conferences", "media", "news",
    "newsletter", "donate", "get-involved", "contact", "toolkits", "not-found"].map(name => `content/pages/${name}.json`),
  ...["toolkit-templates", "site", "theme", "forms", "extra-pages", "settings", "chapters", "campaigns",
    "statements", "giving", "board", "founders", "conferences", "press"].map(name => `content/${name}.json`),
]);
const folders = new Set(["content", "content/pages", "public/uploads", "public/college-logos", "public/donate"]);
const mediaPath = /^public\/(?:uploads|college-logos|donate)\/[a-z0-9_][a-z0-9_.() -]{0,199}\.(?:jpe?g|png|webp|gif|avif)$/i;
type Settings = NonNullable<ReturnType<typeof passwordSettings>>;
type TreeEntry = { path: string; type: string; mode: string; sha: string };
type Git = ReturnType<typeof gitClient>;
let cachedToken: { id: string; token: string; expiry: number; privateKey: string } | undefined;

function sha(value: unknown): value is string {
  return typeof value === "string" && SHA.test(value);
}

function github(path: string, token: string, method = "GET", body?: unknown) {
  return fetch(`${API}${path}`, {
    method, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(12000),
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${token}`,
      "x-github-api-version": "2026-03-10",
      ...(body === undefined ? {} : { "content-type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function installationToken(settings: Settings) {
  const id = `${settings.appId}:${settings.installationId}`;
  if (cachedToken?.id === id && cachedToken.privateKey === settings.privateKey && cachedToken.expiry > Date.now() + 60_000) {
    return cachedToken.token;
  }
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({ iss: settings.appId, iat: now - 60, exp: now + 540 })).toString("base64url");
  const unsigned = `${header}.${payload}`;
  const privateKey = createPrivateKey(settings.privateKey.replace(/\\n/g, "\n"));
  const jwt = `${unsigned}.${sign("RSA-SHA256", Buffer.from(unsigned), privateKey).toString("base64url")}`;
  const result = await github(`/app/installations/${settings.installationId}/access_tokens`, jwt, "POST", {
    repositories: [REPO], permissions: { contents: "write" },
  });
  if (!result.ok) throw new Error("No installation access");
  const data = await result.json();
  if (typeof data.token !== "string" || data.permissions?.contents !== "write" || data.repositories?.length !== 1 ||
    data.repositories[0]?.full_name?.toLowerCase() !== `${OWNER}/${REPO}`.toLowerCase()) {
    throw new Error("Not an SOS-only installation token");
  }
  cachedToken = { id, token: data.token, expiry: Date.parse(data.expires_at), privateKey: settings.privateKey };
  return data.token;
}

function gitClient(token: string) {
  return (path: string, method?: string, body?: unknown) => github(ROOT + path, token, method, body);
}

async function readGit(git: Git, path: string) {
  const res = await git(path);
  if (!res.ok) throw new Error("Could not verify repository data");
  return res.json();
}

function fromGit(result: Response) {
  return new Response(result.body, {
    status: result.status,
    headers: { ...ADMIN_HEADERS, "content-type": "application/json; charset=utf-8" },
  });
}

function readRoute(path: string, params: URLSearchParams) {
  if (path === "/branches/main" || path === "/git/refs/heads/main" || path === "") return path;
  if (/^\/git\/(?:blobs|commits|trees)\/[a-f0-9]{40}$/.test(path)) return path;
  if (path.startsWith("/git/trees/main:")) {
    const folder = path.slice("/git/trees/main:".length);
    if (folders.has(folder)) return `/git/trees/main:${encodeURIComponent(folder)}${params.get("recursive") === "1" ? "?recursive=1" : ""}`;
  }
  if (path === "/commits") {
    const filename = params.get("path");
    if (filename && (contentPaths.has(filename) || mediaPath.test(filename))) {
      return `/commits?${new URLSearchParams({ path: filename, sha: "main", per_page: "1" })}`;
    }
  }
  return null;
}

function rasterMatches(path: string, data: Buffer) {
  const extension = path.split(".").at(-1)?.toLowerCase();
  const head = data.toString("ascii", 0, 12);
  switch (extension) {
    case "jpg": case "jpeg": return data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
    case "png": return data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case "gif": return /^GIF8[79]a/.test(head);
    case "webp": return head.startsWith("RIFF") && head.endsWith("WEBP");
    case "avif": return data.subarray(4, 12).toString("ascii") === "ftypavif";
    default: return false;
  }
}

async function validFile(git: Git, entry: TreeEntry) {
  if (entry.mode !== "100644" || entry.type !== "blob" || !sha(entry.sha)) return false;
  const blob = await readGit(git, `/git/blobs/${entry.sha}`);
  if (blob.encoding !== "base64" || typeof blob.content !== "string" || blob.content.length > MAX_MEDIA * 1.42) return false;
  const data = Buffer.from(blob.content, "base64");
  if (data.length > MAX_MEDIA) return false;
  if (contentPaths.has(entry.path)) {
    try {
      const value = JSON.parse(data.toString("utf8"));
      return !!value && typeof value === "object" && !Array.isArray(value);
    } catch { return false; }
  }
  return mediaPath.test(entry.path) && rasterMatches(entry.path, data);
}

function leaves(result: { tree?: TreeEntry[]; truncated?: boolean }) {
  if (result.truncated !== false || !Array.isArray(result.tree)) throw new Error("Incomplete tree");
  return new Map(result.tree.filter(entry => entry.type !== "tree").map(entry => [entry.path, entry]));
}

async function publish(git: Git, head: string) {
  const [branch, commit] = await Promise.all([
    readGit(git, "/branches/main"), readGit(git, `/git/commits/${head}`),
  ]);
  const base = branch.commit?.sha;
  const baseTree = branch.commit?.commit?.tree?.sha;
  const headTree = commit.tree?.sha;
  if (!sha(base) || !sha(baseTree) || !sha(headTree) ||
    commit.parents?.length !== 1 || commit.parents[0].sha !== base) {
    return editorResponse({ message: "The website changed since you opened this entry. Reload it and try again." }, 409);
  }
  const [before, after] = (await Promise.all([
    readGit(git, `/git/trees/${baseTree}?recursive=1`),
    readGit(git, `/git/trees/${headTree}?recursive=1`),
  ])).map(leaves);
  const changed: TreeEntry[] = [];
  let deleted = 0;
  for (const [path, old] of before) {
    const entry = after.get(path);
    if (!entry && !mediaPath.test(path)) return editorResponse({ message: "Only uploaded images can be deleted." }, 403);
    if (!entry) deleted++;
    if (entry && (entry.sha !== old.sha || entry.mode !== old.mode || entry.type !== old.type)) changed.push(entry);
  }
  for (const [path, entry] of after) if (!before.has(path)) changed.push(entry);
  if (changed.length + deleted > 30 || changed.some(entry => !contentPaths.has(entry.path) && !mediaPath.test(entry.path))) {
    return editorResponse({ message: "Only SOS editor content and supported images can be published." }, 403);
  }
  for (const entry of changed) {
    if (!(await validFile(git, entry))) return editorResponse({ message: "Invalid content or unsupported image." }, 422);
  }
  return fromGit(await git("/git/refs/heads/main", "PATCH", { sha: head, force: false }));
}

export async function editorGit(request: Request) {
  const settings = passwordSettings(request);
  const auth = request.headers.get("authorization");
  if (!settings || auth !== `token ${EDITOR_MARKER}` || !hasEditorSession(request, settings)) {
    return editorResponse({ message: "Open /admin and sign in again." }, 401);
  }
  if (request.method !== "GET" && request.headers.get("origin") !== settings.origin) {
    return editorResponse({ message: "Invalid origin." }, 403);
  }
  const url = new URL(request.url);
  let path: string;
  try {
    path = decodeURIComponent(url.pathname.slice("/api/admin-git".length));
  } catch {
    return editorResponse({ message: "Invalid path." }, 400);
  }
  if (path === "/user" && request.method === "GET") {
    return editorResponse({ id: 0, login: "sos-editor", name: "SOS Editor", avatar_url: "/favicon.svg" });
  }
  if (!(path === ROOT || path.startsWith(ROOT + "/"))) return editorResponse({ message: "Not found." }, 404);
  const endpoint = path.slice(ROOT.length);
  try {
    if (request.method === "GET") {
      const safeRoute = readRoute(endpoint, url.searchParams);
      if (safeRoute === null) return editorResponse({ message: "Not found." }, 404);
      const git = gitClient(await installationToken(settings));
      if (safeRoute === "") {
        const repo = await readGit(git, "");
        return editorResponse({ id: repo.id, name: REPO, full_name: `${OWNER}/${REPO}`,
          owner: { login: OWNER }, default_branch: "main", permissions: { push: true } });
      }
      return fromGit(await git(safeRoute));
    }

    let body;
    try {
      body = await readEditorJSON(request, MAX_MEDIA * 4 / 3 + 1024) as Record<string, unknown>;
      if (!body || Array.isArray(body) || typeof body !== "object") throw new Error("Invalid input");
    } catch {
      return editorResponse({ message: "Invalid request. Images must be 3 MB or smaller." }, 400);
    }
    if (request.method === "POST" && endpoint === "/git/blobs" && body.encoding === "base64" &&
      typeof body.content === "string" && body.content.length <= MAX_MEDIA * 4 / 3 &&
      /^[A-Za-z0-9+/]*={0,2}$/.test(body.content)) {
      const git = gitClient(await installationToken(settings));
      return fromGit(await git(endpoint, "POST", { encoding: "base64", content: body.content }));
    }
    if (request.method === "POST" && endpoint === "/git/trees" && sha(body.base_tree) &&
      Array.isArray(body.tree) && body.tree.length > 0 && body.tree.length <= 30) {
      if (!body.tree.every(entry => entry && typeof entry.path === "string" && entry.mode === "100644" &&
        entry.type === "blob" && ((sha(entry.sha) && contentPaths.has(entry.path)) ||
          ((entry.sha === null || sha(entry.sha)) && mediaPath.test(entry.path))))) {
        return editorResponse({ message: "Only editable SOS content and images are allowed." }, 403);
      }
      const git = gitClient(await installationToken(settings));
      return fromGit(await git(endpoint, "POST", {
        base_tree: body.base_tree, tree: body.tree.map(({ path, type, mode, sha }) => ({ path, type, mode, sha })),
      }));
    }
    if (request.method === "POST" && endpoint === "/git/commits" && sha(body.tree) &&
      Array.isArray(body.parents) && body.parents.length === 1 && sha(body.parents[0]) &&
      typeof body.message === "string" && body.message.trim() && body.message.length <= 500) {
      const git = gitClient(await installationToken(settings));
      return fromGit(await git(endpoint, "POST", { message: body.message, tree: body.tree, parents: body.parents }));
    }
    if (request.method === "PATCH" && endpoint === "/git/refs/heads/main" && sha(body.sha) && body.force === false) {
      return await publish(gitClient(await installationToken(settings)), body.sha);
    }
    return editorResponse({ message: "That change is not supported in the SOS editor." }, 403);
  } catch {
    return editorResponse({ message: "The editor couldn’t verify or save the change with GitHub. Try again or contact the site owner." }, 502);
  }
}
