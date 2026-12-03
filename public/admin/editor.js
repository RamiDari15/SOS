/* This bootstrap uses Decap's persisted-user format (pinned to 3.16.3).
 * The marker has no privilege: every request still needs a server-verified cookie. */
(async function bootstrapEditor() {
  const entry = document.getElementById("editor-entry");
  const form = document.getElementById("editor-password-form");
  const field = document.getElementById("editor-password");
  const submit = form.querySelector("button");
  const status = document.getElementById("editor-status");
  const cmsScript = document.getElementById("editor-bootstrap").dataset.cmsSrc;
  const sessionPath = "/api/admin-session";
  const key = "decap-cms-user";
  const marker = "sos-editor-cookie";
  const origin = window.location.origin;

  function initialize(passwordMode) {
    const config = { display_url: origin, backend: { base_url: origin } };
    if (passwordMode) {
      config.local_backend = false;
      config.backend.api_root = origin + "/api/admin-git";
      config.backend.auth_endpoint = "admin/index.html";
      window.localStorage.setItem(key, JSON.stringify({ backendName: "github", token: marker }));
      // Decap's native Sign out calls LocalStorageAuthStore.logout(). Also end the
      // real HTTP-only session, then bring the editor back to the password form.
      const removeItem = Storage.prototype.removeItem;
      function endSession() {
        window.fetch(sessionPath, { method: "DELETE" }).then(response => {
          if (!response.ok) throw new Error("Sign-out failed");
          window.location.replace("/admin/index.html");
        }).catch(() => {
          document.body.replaceChildren(entry);
          status.textContent = "Couldn’t finish signing out. Check your connection and try again.";
          const retry = document.createElement("button");
          retry.textContent = "Retry sign-out";
          retry.addEventListener("click", () => { retry.remove(); endSession(); });
          status.after(retry);
        });
      }
      Storage.prototype.removeItem = function (name) {
        const signOut = this === window.localStorage && name === key &&
          this.getItem(key)?.includes(marker);
        removeItem.call(this, name);
        if (signOut) endSession();
      };
    }
    const script = document.createElement("script");
    script.src = cmsScript;
    script.onload = () => {
      window.CMS.init({ config });
      entry.remove();
    };
    script.onerror = () => { status.textContent = "The editor couldn’t load. Reload this page and try again."; };
    document.head.appendChild(script);
  }

  try {
    if (window.location.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)) {
      initialize(false);
      return;
    }
    const response = await window.fetch(sessionPath, { cache: "no-store" });
    if (!response.ok) throw new Error("No status");
    const session = await response.json();
    if (session.mode === "github") {
      initialize(false);
      return;
    }
    if (!session.configured) {
      status.textContent = "The editor isn’t set up at this address. Ask the site owner for the editor link.";
      return;
    }
    if (session.signedIn) {
      initialize(true);
      return;
    }
    status.textContent = "Enter the password provided by the site owner.";
    form.hidden = false;
    form.addEventListener("submit", async event => {
      event.preventDefault();
      submit.disabled = true;
      status.textContent = "Signing in…";
      try {
        const result = await window.fetch(sessionPath, { method: "POST",
          headers: { "content-type": "application/json" }, body: JSON.stringify({ password: field.value }) });
        if (result.ok && (await result.json()).signedIn === true) {
          field.value = "";
          form.hidden = true;
          status.textContent = "Opening the editor…";
          initialize(true);
          return;
        }
        status.textContent = result.status === 401 ? "That password didn’t match. Try again." :
          result.status === 429 ? "Too many attempts. Wait a minute and try again." : "Couldn’t sign in. Try again in a moment.";
      } catch {
        status.textContent = "Couldn’t reach the editor. Check your connection and try again.";
      } finally {
        submit.disabled = false;
      }
    });
  } catch {
    status.textContent = "Couldn’t reach the editor. Reload this page and try again.";
  }
})();
