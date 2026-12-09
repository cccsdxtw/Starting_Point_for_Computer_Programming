const assert = require("node:assert/strict");
const logic = require("./shell-logic");

assert.deepEqual(logic.parseVer("v1.2.3"), [1, 2, 3]);
assert.deepEqual(logic.parseVer("V10.0.1-extra"), [10, 0, 1]);
assert.equal(logic.parseVer("latest"), null);
assert.equal(logic.cmpVer([1, 2, 0], [1, 1, 9]), 1);
assert.equal(logic.cmpVer([1, 2, 0], [1, 2, 0]), 0);

assert.equal(logic.releaseNote({ tag_name: "v1.2.0", name: "v1.2.0 修好溫度" }), "修好溫度");
assert.equal(logic.releaseNote({ tag_name: "v1.2.0", name: "v1.2.0" }), "v1.2.0");
assert.equal(logic.releaseNote({ tag_name: "v1.2.0", name: "另外的標題" }), "另外的標題");

const releases = [
  { tag_name: "v0.2.0", name: "v0.2.0 第二版", draft: false, prerelease: false },
  { tag_name: "v0.3.0", name: "v0.3.0 預覽", draft: false, prerelease: true },
  { tag_name: "v0.9.0", name: "草稿", draft: true, prerelease: false },
  { tag_name: "v0.1.0", name: "v0.1.0 第一版", draft: false, prerelease: false },
];

assert.deepEqual(logic.historyFromReleases(releases).map((item) => item.tag), ["v0.2.0", "v0.3.0", "v0.1.0"]);
assert.equal(logic.newestRelease(releases, logic.parseVer("v0.1.0")).tag_name, "v0.2.0");
assert.equal(logic.newestRelease(releases, logic.parseVer("v0.2.0")), null);

const withCurrent = logic.ensureCurrent(
  [{ tag: "v0.0.1", note: "舊的" }],
  "v0.1.0",
  "目前這一版",
);
assert.equal(withCurrent[0].tag, "v0.1.0");
assert.equal(logic.ensureCurrent(withCurrent, "v0.1.0", "目前這一版").length, 2);

assert.equal(logic.validRepo("cccsdxtw/Starting_Point_for_Computer_Programming"), true);
assert.equal(logic.validRepo("not a repo"), false);
assert.equal(logic.safeHref("https://github.com/cccsdxtw"), "https://github.com/cccsdxtw");
assert.equal(logic.safeHref("mailto:hi0729@hotmail.com"), "mailto:hi0729@hotmail.com");
assert.equal(logic.safeHref("javascript:alert(1)"), "");

assert.equal(logic.runtimeOf(null), "browser");
assert.equal(logic.runtimeOf({ runtime: "browser" }), "browser");
assert.equal(logic.runtimeOf({ runtime: "exe" }), "exe");
assert.deepEqual(logic.normalizeHost({ runtime: "exe", version: "v1.2.3", window: false }), {
  runtime: "exe",
  version: "v1.2.3",
  window: false,
  viaHost: true,
});
assert.equal(logic.normalizeHost({ runtime: "phone" }), null);
assert.equal(logic.normalizeHost({ runtime: "exe", version: "latest" }).version, "");
assert.equal(logic.browserUpdateMode({ browserUpdate: "page" }), "page");
assert.equal(logic.browserUpdateMode({ updateStyle: "page" }), "page");
assert.equal(logic.browserUpdateMode({}), "release");
assert.equal(logic.shouldReloadPage("browser", "page", "https://example.com/app/"), true);
assert.equal(logic.shouldReloadPage("exe", "page", "https://example.com/app/"), false);
assert.equal(logic.shouldReloadPage("browser", "page", ""), false);

console.log("shell-logic.test.js ok");
