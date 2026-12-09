(function () {
  const logic = window.ShellLogic;
  const cfg = window.APP_CONFIG || {};
  const id = String(cfg.id || "starter").replace(/[^\w-]/g, "") || "starter";
  const version = String(cfg.version || "v0.1.0");
  const repo = String(cfg.repo || "").trim();
  const browserUpdate = logic.browserUpdateMode(cfg);
  const livePage = String(cfg.livePage || "").trim();
  const themeKey = id + "_theme";
  const pinKey = id + "_pinned_version";
  const autoKey = id + "_auto_update";

  const themeToggle = document.querySelector("#themeToggle");
  const historyList = document.querySelector("#historyVersionList");
  const historyStatus = document.querySelector("#historyStatus");
  const autoUpdateCheck = document.querySelector("#autoUpdateCheck");
  const checkUpdateBtn = document.querySelector("#checkUpdateBtn");
  const versionStatus = document.querySelector("#versionStatus");
  const applyBtn = document.querySelector("#applyBtn");

  let releases = [];
  let releasesFetched = false;
  let historyItems = [];
  let pinned = "";
  let checking = false;
  let hostInfo = null;

  try {
    pinned = localStorage.getItem(pinKey) || "";
  } catch (e) {}

  const title = document.querySelector("#appTitle");
  if (title && cfg.title) title.textContent = cfg.title;
  if (cfg.title) document.title = cfg.title;
  const intro = document.querySelector("#appIntro");
  if (intro && cfg.intro) intro.textContent = cfg.intro;
  if (applyBtn && cfg.applyLabel) applyBtn.textContent = cfg.applyLabel;

  function applyTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    if (next === "dark") document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
    try {
      localStorage.setItem(themeKey, next);
    } catch (e) {}
    if (!themeToggle) return;
    const isDark = next === "dark";
    themeToggle.textContent = isDark ? "白天模式" : "黑夜模式";
    themeToggle.setAttribute("aria-pressed", String(isDark));
  }

  applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  function setCollapsed(section, collapsed) {
    section.classList.toggle("is-collapsed", collapsed);
    const button = section.querySelector(".credits-toggle");
    if (!button) return;
    button.textContent = collapsed ? "展開" : "收合";
    button.setAttribute("aria-expanded", String(!collapsed));
  }

  function bindCollapse(section) {
    const head = section.querySelector(".credits-head");
    const button = section.querySelector(".credits-toggle");
    if (!head) return;
    head.addEventListener("click", (event) => {
      if (event.target.closest("a")) return;
      setCollapsed(section, !section.classList.contains("is-collapsed"));
      if (button) button.blur();
    });
  }

  for (const section of document.querySelectorAll(".credits")) bindCollapse(section);

  const open = new URLSearchParams(location.search).get("open");
  if (open) {
    const section = document.querySelector("#" + CSS.escape(open));
    if (section) setCollapsed(section, false);
  }

  function addLink(parent, label, href) {
    const safe = logic.safeHref(href);
    if (!safe) return;
    const link = document.createElement("a");
    link.href = safe;
    link.textContent = label;
    if (safe.startsWith("http")) {
      link.target = "_blank";
      link.rel = "noopener";
    }
    parent.append(link);
  }

  function renderCredits() {
    const body = document.querySelector("#creditsBody");
    if (!body) return;
    const introNode = document.querySelector("#creditsIntro");
    if (introNode && cfg.creditsIntro) introNode.textContent = cfg.creditsIntro;
    body.replaceChildren();

    const list = document.createElement("ul");
    list.className = "credit-list";
    for (const person of Array.isArray(cfg.credits) ? cfg.credits : []) {
      const item = document.createElement("li");
      item.className = "credit-card";
      if (person.image && logic.safeHref(person.image)) {
        const image = document.createElement("img");
        image.src = person.image;
        image.alt = person.name || "";
        image.width = 48;
        image.height = 48;
        item.append(image);
      }
      const meta = document.createElement("div");
      meta.className = "meta";
      const name = document.createElement("p");
      name.className = "name";
      name.textContent = person.name || "";
      if (person.role) {
        const role = document.createElement("span");
        role.className = "role";
        role.textContent = " " + person.role;
        name.append(role);
      }
      const desc = document.createElement("p");
      desc.className = "desc";
      desc.textContent = person.desc || "";
      meta.append(name, desc);
      const links = document.createElement("div");
      links.className = "links";
      for (const link of Array.isArray(person.links) ? person.links : []) {
        addLink(links, link.label || link.href, link.href);
      }
      if (links.childNodes.length) meta.append(links);
      item.append(meta);
      list.append(item);
    }
    body.append(list);

    if (cfg.sponsor && cfg.sponsor.href) {
      const sponsor = document.createElement("div");
      sponsor.className = "sponsor";
      const heading = document.createElement("h3");
      heading.textContent = "贊助";
      const text = document.createElement("p");
      text.textContent = cfg.sponsor.text || "";
      sponsor.append(heading, text);
      addLink(sponsor, cfg.sponsor.label || "贊助", cfg.sponsor.href);
      const link = sponsor.querySelector("a");
      if (link) link.className = "kofi-btn";
      body.append(sponsor);
    }

    const reports = Array.isArray(cfg.bugReports) ? cfg.bugReports : [];
    if (reports.length) {
      const box = document.createElement("div");
      box.className = "bug-report";
      const heading = document.createElement("h3");
      heading.textContent = "BUG 回報";
      const text = document.createElement("p");
      text.textContent = "用起來怪怪的、壞掉、或有想法，歡迎從下面管道找我們。";
      const reportList = document.createElement("ul");
      reportList.className = "bug-report-list";
      for (const report of reports) {
        const item = document.createElement("li");
        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = report.tag || "";
        item.append(tag);
        addLink(item, report.label || report.href, report.href);
        reportList.append(item);
      }
      box.append(heading, text, reportList);
      body.append(box);
    }
  }

  renderCredits();

  function pageVersion() {
    const match = location.pathname.match(/\/(v\d+\.\d+\.\d+)(?:\/|$)/i);
    if (match) return match[1];
    if (hostInfo && hostInfo.version) return hostInfo.version;
    return version;
  }

  function runtime() {
    return logic.runtimeOf(hostInfo);
  }

  function paintRuntimeHint() {
    const hint = document.querySelector("#runtimeHint");
    if (!hint) return;
    if (runtime() === "exe") {
      if (hostInfo && hostInfo.window === false) {
        hint.textContent = "現在用視窗程式的更新方式。這台電腦沒有自己的視窗，所以先開在瀏覽器。更新會打開新的安裝檔。";
        return;
      }
      hint.textContent = "現在是自己的視窗。和瀏覽器是同一份頁面。更新會打開新的安裝檔。";
      return;
    }
    if (logic.shouldReloadPage(runtime(), browserUpdate, livePage)) {
      hint.textContent = "現在是瀏覽器。瀏覽器和 EXE 用的是同一份頁面。發現新版會換到網站。";
      return;
    }
    hint.textContent = "現在是瀏覽器。瀏覽器和 EXE 用的是同一份頁面。發現新版會打開發行頁。";
  }

  async function detectHost() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 800);
    try {
      const response = await fetch("/api/host", { cache: "no-store", signal: controller.signal });
      if (!response.ok) return null;
      return logic.normalizeHost(await response.json());
    } catch (e) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async function openRelease(tag) {
    if (hostInfo && hostInfo.viaHost) {
      try {
        const response = await fetch("/api/open", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tag }),
        });
        if (response.ok) return true;
      } catch (e) {}
    }
    const page = releasePage(tag);
    if (!page) return false;
    window.open(page, "_blank", "noopener");
    return true;
  }

  function releasePage(tag) {
    if (!logic.validRepo(repo)) return "";
    return `https://github.com/${repo}/releases/tag/${encodeURIComponent(tag)}`;
  }

  function renderHistory() {
    if (!historyList) return;
    const current = pageVersion();
    historyList.replaceChildren();
    for (const item of historyItems) {
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      const tag = document.createElement("span");
      tag.className = "history-tag";
      tag.textContent = item.tag;
      const note = document.createElement("span");
      note.className = "history-note";
      note.textContent = item.note || "";
      button.append(tag, note);
      if (item.tag === pinned || (!pinned && item.tag === current)) button.classList.add("is-selected");
      button.addEventListener("click", () => chooseVersion(item.tag));
      li.append(button);
      historyList.append(li);
    }
  }

  async function chooseVersion(tag) {
    if (tag === pageVersion()) {
      pinned = tag;
      try {
        localStorage.setItem(pinKey, tag);
      } catch (e) {}
      renderHistory();
      if (historyStatus) historyStatus.textContent = `現在就是 ${tag}`;
      setAutoUpdate(false);
      return;
    }
    const opened = await openRelease(tag);
    if (historyStatus) historyStatus.textContent = opened ? `已打開 ${tag} 的發行頁` : `${tag} 還沒有發行頁`;
  }

  function renderVersionStatus(text, kind) {
    if (!versionStatus) return;
    versionStatus.textContent = text;
    versionStatus.classList.toggle("is-ok", kind === "ok");
    versionStatus.classList.toggle("is-warn", kind === "warn");
  }

  function autoUpdateSavedOn() {
    let saved = "1";
    try {
      saved = localStorage.getItem(autoKey) ?? "1";
    } catch (e) {}
    return saved !== "0" && saved !== "off";
  }

  function setAutoUpdate(on, quiet) {
    if (autoUpdateCheck) autoUpdateCheck.checked = on;
    try {
      localStorage.setItem(autoKey, on ? "1" : "0");
    } catch (e) {}
    if (!on && !quiet) renderVersionStatus(`本機 ${pageVersion()} · 自動更新已關，仍可按「檢查更新」`);
  }

  async function readLocalReleases() {
    const response = await fetch("releases.json", { cache: "no-store" });
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  }

  async function readReleaseList(force) {
    if (releasesFetched && !force) return releases;
    releasesFetched = true;
    if (hostInfo && hostInfo.viaHost) {
      try {
        const response = await fetch("/api/releases", { cache: "no-store" });
        if (!response.ok) throw new Error(String(response.status));
        const data = await response.json();
        releases = Array.isArray(data) ? data : [];
        return releases;
      } catch (e) {}
    }
    if (logic.validRepo(repo)) {
      try {
        const response = await fetch(
          `https://api.github.com/repos/${repo}/releases?per_page=20`,
          { headers: { Accept: "application/vnd.github+json" } },
        );
        if (!response.ok) throw new Error(String(response.status));
        const data = await response.json();
        releases = Array.isArray(data) ? data : [];
        return releases;
      } catch (error) {
        try {
          releases = await readLocalReleases();
          return releases;
        } catch (e) {
          throw error;
        }
      }
    }
    releases = await readLocalReleases();
    return releases;
  }

  async function loadHistory() {
    if (historyStatus) historyStatus.textContent = "讀取版本中…";
    try {
      const data = await readReleaseList(false);
      historyItems = logic.ensureCurrent(
        logic.historyFromReleases(data),
        pageVersion(),
        cfg.versionNote || "目前這一版",
      );
      if (historyStatus) historyStatus.textContent = "";
    } catch (e) {
      historyItems = logic.ensureCurrent([], pageVersion(), cfg.versionNote || "目前這一版");
      if (historyStatus) historyStatus.textContent = "讀不到版本，稍後再試。";
    }
    renderHistory();
  }

  async function checkLatestVersion(openPage) {
    if (checking) return;
    checking = true;
    if (checkUpdateBtn) checkUpdateBtn.disabled = true;
    renderVersionStatus("檢查中…");
    try {
      const data = await readReleaseList(openPage);
      const newer = logic.newestRelease(data, logic.parseVer(pageVersion()));
      if (newer) {
        renderVersionStatus(`有新版本 ${newer.tag_name}`, "warn");
        if (runtime() === "exe") {
          if (openPage) {
            renderVersionStatus(`已打開 ${newer.tag_name} 的下載頁`, "warn");
            await openRelease(newer.tag_name);
          }
          return;
        }
        if (logic.shouldReloadPage(runtime(), browserUpdate, livePage)) {
          window.setTimeout(() => {
            location.replace(`${livePage}?updated=${encodeURIComponent(newer.tag_name)}`);
          }, 400);
          return;
        }
        if (openPage) await openRelease(newer.tag_name);
      } else {
        renderVersionStatus(`已跟上最新 ${pageVersion()}`, "ok");
      }
    } catch (e) {
      renderVersionStatus(`本機 ${pageVersion()} · 檢查失敗（可稍後再試）`, "warn");
    } finally {
      checking = false;
      if (checkUpdateBtn) checkUpdateBtn.disabled = false;
    }
  }

  const updated = new URLSearchParams(location.search).get("updated");

  async function boot() {
    hostInfo = await detectHost();
    paintRuntimeHint();
    if (updated) renderVersionStatus(`已換到 ${updated}`, "ok");
    else renderVersionStatus(`本機 ${pageVersion()}`);
    setAutoUpdate(autoUpdateSavedOn(), Boolean(updated));
    await loadHistory();
    if (autoUpdateCheck && autoUpdateCheck.checked && !updated) await checkLatestVersion(false);
  }
  if (autoUpdateCheck) {
    autoUpdateCheck.addEventListener("change", () => {
      setAutoUpdate(autoUpdateCheck.checked);
      if (autoUpdateCheck.checked) checkLatestVersion(false);
    });
  }
  if (checkUpdateBtn) {
    checkUpdateBtn.addEventListener("click", () => {
      releasesFetched = false;
      releases = [];
      checkLatestVersion(true);
    });
  }
  if (applyBtn) {
    applyBtn.addEventListener("click", () => {
      const event = new CustomEvent("starter:apply", { cancelable: true, detail: { version: pageVersion() } });
      if (!document.dispatchEvent(event)) return;
      const label = cfg.applyLabel || "確定";
      applyBtn.textContent = "已確認";
      window.setTimeout(() => {
        applyBtn.textContent = label;
      }, 1200);
    });
  }

  boot();

  window.Starter = {
    config: cfg,
    pageVersion,
    runtime,
    setCollapsed,
    checkUpdate: () => checkLatestVersion(true),
  };
})();
