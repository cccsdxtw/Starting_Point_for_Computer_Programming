(function () {
  const cfg = window.APP_CONFIG || {};
  const id = String(cfg.id || "starter").replace(/[^\w-]/g, "") || "starter";
  const noteKey = id + "_note";
  const note = document.querySelector("#note");
  const savedNote = document.querySelector("#savedNote");
  if (!note || !savedNote) return;

  try {
    note.value = localStorage.getItem(noteKey) || "";
  } catch (e) {}
  if (note.value) savedNote.textContent = "上次留下的話還在。";

  document.addEventListener("starter:apply", () => {
    const text = note.value.trim();
    try {
      localStorage.setItem(noteKey, text);
    } catch (e) {}
    savedNote.textContent = text ? "已記下這句。" : "這格是空的，已清掉上次的話。";
  });
})();
