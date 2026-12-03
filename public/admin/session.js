/* Decap 3.16.3 restores its session before calling the login endpoint. Do not
 * let a token cached by the old OAuth app or password flow survive the migration. */
(function discardLegacyEditorSession() {
  if (window.location.protocol !== "https:") return; // Keep the HTTP local backend usable.
  var storageKey = "decap-cms-user";
  try {
    var data = window.localStorage.getItem(storageKey);
    if (!data) return;
    var user = JSON.parse(data);
    if (typeof user?.token !== "string" || !/^ghu_[A-Za-z0-9]+$/.test(user.token)) {
      window.localStorage.removeItem(storageKey);
    }
  } catch {
    try { window.localStorage.removeItem(storageKey); } catch { /* Storage is unavailable. */ }
  }
})();
