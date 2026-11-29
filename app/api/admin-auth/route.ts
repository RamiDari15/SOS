import { CALLBACK_PATH, STATE_COOKIE, clearFailures, clientAddress, errorPage, handoffPage, isLockedOut, MIN_PASSWORD_LENGTH, oauthEnv, passwordEnv, passwordPage, recordFailure, sameSecret } from "../../lib/admin-auth";

export const dynamic = "force-dynamic";

/**
 * Step 1 of signing in to /admin. Decap opens this address in a small window.
 * With a password set up it shows the password box; otherwise (or with ?github=1) it sends the person to GitHub.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const password = passwordEnv();
  const env = oauthEnv();
  if (password && url.searchParams.get("github") !== "1") {
    if (password.tooShort) return errorPage(`The editor password (ADMIN_PASSWORD in Vercel) must be at least ${MIN_PASSWORD_LENGTH} characters. Choose a longer one and redeploy.`, 500);
    return passwordPage({ githubToo: Boolean(env) });
  }
  if (!env) return errorPage("The editor's sign-in is not set up yet. In Vercel, add ADMIN_PASSWORD and ADMIN_GITHUB_TOKEN (password sign-in), or GITHUB_OAUTH_CLIENT_ID and GITHUB_OAUTH_CLIENT_SECRET (GitHub sign-in). See docs/ADMIN-GUIDE.md.", 500);

  const state = crypto.randomUUID();
  const authorize = new URL("https://github.com/login/oauth/authorize");
  authorize.searchParams.set("client_id", env.clientId);
  authorize.searchParams.set("redirect_uri", `${url.origin}${CALLBACK_PATH}`);
  // Decap asks for "repo" (needed to save to the repository); never widen it.
  authorize.searchParams.set("scope", url.searchParams.get("scope") === "public_repo" ? "public_repo" : "repo");
  authorize.searchParams.set("state", state);

  const secure = url.protocol === "https:" ? "; Secure" : "";
  return new Response(null, {
    status: 302,
    headers: {
      location: authorize.toString(),
      "set-cookie": `${STATE_COOKIE}=${state}; Path=/api/admin-auth; Max-Age=600; HttpOnly; SameSite=Lax${secure}`,
      "cache-control": "no-store",
    },
  });
}

/** Password sign-in: the password box above posts here. */
export async function POST(request: Request) {
  const password = passwordEnv();
  if (!password || password.tooShort) return errorPage("Password sign-in is not set up.", 404);
  const githubToo = Boolean(oauthEnv());

  // Only accept the form from this site's own sign-in window.
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return errorPage("This sign-in request came from another website.", 403);

  const ip = clientAddress(request);
  if (isLockedOut(ip)) return passwordPage({ githubToo, error: "Too many wrong passwords. Wait 15 minutes and try again." });

  let given = "";
  try {
    const form = await request.formData();
    given = String(form.get("password") ?? "");
  } catch {
    return passwordPage({ githubToo, error: "Type the password and press Sign in." });
  }

  if (!given || given.length > 500 || !(await sameSecret(given, password.password))) {
    recordFailure(ip);
    await new Promise(r => setTimeout(r, 800));
    return passwordPage({ githubToo, error: "That password is not right. Check for typing mistakes and capital letters, then try again." });
  }
  clearFailures(ip);
  return handoffPage({ token: password.token });
}
