// 新程式先改這一檔。其餘外殼（配色、收合、製作名單、歷史版本、更新）不用重寫。
window.APP_CONFIG = {
  // 本機記住設定時用的名字。每個程式換一個，避免互相蓋掉。
  id: "starter",
  title: "共用起始點",
  intro: "新程式寫在中間這一區。配色、收合、製作名單、歷史版本、檢查更新和自動更新已經在這頁，複製後留著就好。",
  version: "v0.1.0",
  versionNote: "共用起始點",
  // owner/repo。有 GitHub release 之後，歷史版本和檢查更新會讀這裡。
  repo: "cccsdxtw/Starting_Point_for_Computer_Programming",
  // 瀏覽器上的更新。"page" 會換到 livePage。空的 livePage，或 "release"，就只打開發行頁。
  // EXE / 自己的視窗不看這項，一律打開新的安裝檔，不會把視窗換走。
  browserUpdate: "release",
  livePage: "",
  applyLabel: "確定",
  creditsIntro: "謝謝一起把這些程式做出來的人。",
  credits: [
    {
      name: "拉基蛋",
      role: "作者本人",
      desc: "說人話的工程師\n卡在桶子裡的蛋",
      image: "https://avatars.githubusercontent.com/u/29847865?v=4",
      links: [{ label: "Twitch", href: "https://www.twitch.tv/garbage_egg" }],
    },
    {
      name: "Cursor",
      role: "協作者",
      desc: "好用的 AI 工具",
      image: "https://cursor.com/apple-touch-icon.png",
      links: [{ label: "官網", href: "https://cursor.com" }],
    },
  ],
  sponsor: {
    text: "喜歡這套工具的話，歡迎請作者喝杯咖啡。",
    href: "https://ko-fi.com/cccsdxtw",
    label: "Ko-fi · 贊助",
  },
  bugReports: [
    { tag: "Lit.Link", label: "lajidan", href: "https://lit.link/en/lajidan" },
    { tag: "FB 粉絲團", label: "拉基蛋的拉基桶", href: "https://www.facebook.com/garbageegg/" },
    { tag: "GitHub", label: "董浩", href: "https://github.com/cccsdxtw" },
    { tag: "Discord", label: "拉基蛋的拉基桶", href: "https://discord.com/invite/pegSKKWh8w" },
    { tag: "Email", label: "hi0729@hotmail.com", href: "mailto:hi0729@hotmail.com" },
    { tag: "Email", label: "cccsdxtw@gmail.com", href: "mailto:cccsdxtw@gmail.com" },
  ],
};
