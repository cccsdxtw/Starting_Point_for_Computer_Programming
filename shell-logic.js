(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ShellLogic = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function parseVer(tag) {
    const match = String(tag || "").trim().replace(/^v/i, "").match(/^(\d+)\.(\d+)\.(\d+)/);
    if (!match) return null;
    return [Number(match[1]), Number(match[2]), Number(match[3])];
  }

  function cmpVer(a, b) {
    for (let i = 0; i < 3; i += 1) {
      if (a[i] !== b[i]) return a[i] - b[i];
    }
    return 0;
  }

  function releaseNote(release) {
    const tag = String(release.tag_name || "");
    const title = String(release.name || "").trim();
    if (title.toLowerCase().startsWith(tag.toLowerCase())) {
      const rest = title.slice(tag.length).trim();
      if (rest) return rest;
    }
    return title;
  }

  function historyFromReleases(releases) {
    return (Array.isArray(releases) ? releases : [])
      .filter((release) => release && !release.draft && release.tag_name)
      .map((release) => ({ tag: String(release.tag_name), note: releaseNote(release) }));
  }

  function newestRelease(releases, local) {
    let best = null;
    let bestVer = null;
    for (const release of Array.isArray(releases) ? releases : []) {
      if (!release || release.draft || release.prerelease) continue;
      const remote = parseVer(release.tag_name);
      if (!remote || !local || cmpVer(remote, local) <= 0) continue;
      if (!bestVer || cmpVer(remote, bestVer) > 0) {
        best = release;
        bestVer = remote;
      }
    }
    return best;
  }

  function ensureCurrent(items, tag, note) {
    const list = Array.isArray(items) ? items.slice() : [];
    if (!tag || list.some((item) => item.tag === tag)) return list;
    list.unshift({ tag, note: note || "目前這一版" });
    return list;
  }

  function validRepo(value) {
    return /^[\w.-]+\/[\w.-]+$/.test(String(value || "").trim());
  }

  function safeHref(href) {
    const raw = String(href || "").trim();
    if (!raw) return "";
    try {
      const url = new URL(raw, "https://example.invalid");
      if (url.protocol === "http:" || url.protocol === "https:" || url.protocol === "mailto:") return raw;
    } catch (e) {}
    return "";
  }

  function normalizeHost(data) {
    if (!data || (data.runtime !== "exe" && data.runtime !== "browser")) return null;
    const version = String(data.version || "").trim();
    return {
      runtime: data.runtime,
      version: /^v\d+\.\d+\.\d+$/i.test(version) ? version : "",
      window: data.window !== false,
      viaHost: true,
    };
  }

  function runtimeOf(host) {
    return host && host.runtime === "exe" ? "exe" : "browser";
  }

  function shouldReloadPage(runtime, browserUpdate, livePage) {
    return runtime !== "exe" && browserUpdate === "page" && /^https?:\/\//i.test(String(livePage || "").trim());
  }

  function browserUpdateMode(config) {
    const cfg = config || {};
    if (cfg.browserUpdate === "page" || cfg.updateStyle === "page") return "page";
    return "release";
  }

  return {
    parseVer,
    cmpVer,
    releaseNote,
    historyFromReleases,
    newestRelease,
    ensureCurrent,
    validRepo,
    safeHref,
    normalizeHost,
    runtimeOf,
    shouldReloadPage,
    browserUpdateMode,
  };
});
