import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const COOKIE = "__Host-sos_editor";
const SESSION_SECONDS = 60 * 60 * 4;
export const EDITOR_MARKER = "sos-editor-cookie";
export const ADMIN_HEADERS = {
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
};

export function passwordMode() {
  return process.env.SOS_ADMIN_MODE === "password";
}

export function editorResponse(body: unknown, status = 200) {
  return Response.json(body, { status, headers: ADMIN_HEADERS });
}

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

export function passwordSettings(request: Request) {
  const { SOS_ADMIN_ORIGIN: origin, SOS_ADMIN_PASSWORD: password,
    SOS_ADMIN_SESSION_SECRET: secret, SOS_GITHUB_APP_PRIVATE_KEY: privateKey,
    SOS_GITHUB_APP_ID: appId, SOS_GITHUB_INSTALLATION_ID: installationId } = process.env;
  if (!passwordMode() || !origin?.startsWith("https://") || new URL(request.url).origin !== origin ||
    !password || password.length < 16 || !secret || Buffer.byteLength(secret) < 32 || secret === password ||
    !privateKey || !appId || !installationId || !/^\d+$/.test(appId) || !/^\d+$/.test(installationId)) {
    return null;
  }
  return { origin, password, secret, privateKey, appId, installationId };
}

type Settings = NonNullable<ReturnType<typeof passwordSettings>>;

function signature(payload: string, settings: Settings) {
  return createHmac("sha256", settings.secret)
    .update(`sos-editor:v1:${settings.origin}:${digest(settings.password).toString("hex")}:${payload}`)
    .digest("base64url");
}

export function hasEditorSession(request: Request, settings: Settings) {
  const cookies = request.headers.get("cookie")?.split(/;\s*/).filter(value => value.startsWith(`${COOKIE}=`));
  if (cookies?.length !== 1) return false;
  const cookie = cookies[0].slice(COOKIE.length + 1);
  const match = /^(\d{10}\.[A-Za-z0-9_-]{32})\.([A-Za-z0-9_-]{43})$/.exec(cookie);
  if (!match) return false;
  const [expiry] = match[1].split(".");
  return Number(expiry) > Math.floor(Date.now() / 1000) &&
    timingSafeEqual(Buffer.from(match[2]), Buffer.from(signature(match[1], settings)));
}

function sessionCookie(value: string, seconds: number) {
  return `${COOKIE}=${value}; Path=/; Max-Age=${seconds}; Secure; HttpOnly; SameSite=Strict`;
}

/** Read a bounded JSON request. Never relay the raw request or its headers. */
export async function readEditorJSON(request: Request, maxBytes: number): Promise<unknown> {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json" || !request.body) throw new Error("Expected JSON");
  const stream = request.body.getReader();
  let length = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const chunk = await stream.read();
    if (chunk.done) break;
    length += chunk.value.byteLength;
    if (length > maxBytes) {
      await stream.cancel();
      throw new Error("Request too large");
    }
    chunks.push(chunk.value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

export function editorSessionStatus(request: Request) {
  if (!passwordMode()) return editorResponse({ mode: "github" });
  const settings = passwordSettings(request);
  return editorResponse({ mode: "password", configured: !!settings,
    signedIn: !!settings && hasEditorSession(request, settings) });
}

export async function openEditorSession(request: Request) {
  const settings = passwordSettings(request);
  if (!settings) return editorResponse({ message: "Sign-in is not set up at this address." }, 503);
  if (request.headers.get("origin") !== settings.origin) return editorResponse({ message: "Invalid origin." }, 403);
  let input: { password?: unknown };
  try {
    input = await readEditorJSON(request, 4096) as typeof input;
  } catch {
    return editorResponse({ message: "Could not read the password." }, 400);
  }
  if (typeof input?.password !== "string" || !timingSafeEqual(digest(input.password), digest(settings.password))) {
    return editorResponse({ message: "That password didn’t match. Try again." }, 401);
  }
  const expiry = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = `${expiry}.${randomBytes(24).toString("base64url")}`;
  const response = editorResponse({ signedIn: true });
  response.headers.set("set-cookie", sessionCookie(`${payload}.${signature(payload, settings)}`, SESSION_SECONDS));
  return response;
}

export function closeEditorSession(request: Request) {
  const settings = passwordSettings(request);
  if (!settings || request.headers.get("origin") !== settings.origin) return editorResponse({ message: "Invalid origin." }, 403);
  const response = editorResponse({ signedIn: false });
  response.headers.set("set-cookie", sessionCookie("", 0));
  return response;
}
