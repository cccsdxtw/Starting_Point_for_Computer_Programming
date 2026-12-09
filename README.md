# 共用起始點

新程式從這裡開始。配色、收合、製作名單、歷史版本、檢查更新、自動更新已經在這一頁。人蔘產生器、排風扇溫度、OBS 工具、NearSay 用的就是這一套。

現在 **[v0.1.0](https://github.com/cccsdxtw/Starting_Point_for_Computer_Programming/releases/tag/v0.1.0)**。各版說明在 [Releases](https://github.com/cccsdxtw/Starting_Point_for_Computer_Programming/releases)。

瀏覽器和 EXE 用同一份 `index.html`。

## 瀏覽器／視窗

| | **瀏覽器** | **自己的視窗、EXE** |
|---|---|---|
| 頁面 | 同一份 | 同一份，包進程式裡 |
| 怎麼開 | GitHub Pages，或雙擊 `用瀏覽器開啟.bat` | 雙擊 `啟動.bat` |
| 發現新版 | `browserUpdate` 是 `page` 就換到 `livePage`；否則打開發行頁 | 視窗留著。按「檢查更新」打開新的安裝檔；沒有 EXE 就打開發行頁 |
| 打包 | 不用 | Windows：`pyinstaller packaging/starter.spec` |

頁面會先問 `/api/host`。有回答就照那個宿主走；沒有（純網站或直接開檔案）就當成瀏覽器。

## 從這裡開始

1. 複製這個資料夾，改成新的專案名字。
2. 打開 `app.config.js`，改名字、`id`、版本、`repo`、製作名單。每個程式的 `id` 要不同，白天黑夜和自動更新才不會互相蓋掉。
3. 程式本身寫在 `index.html` 的 `<main id="app">` 和 `app.js`。`shell.css`、`shell.js`、`shell-logic.js` 留著。
4. 網站開 `index.html`。這台電腦雙擊 `用瀏覽器開啟.bat` 或 `啟動.bat`。

要自己的視窗，先 `pip install pywebview`。這台電腦沒有視窗套件時，`啟動.bat` 會先開在瀏覽器，更新方式仍是視窗那一種。

底欄的「確定」會送出 `starter:apply`。`app.js` 聽這個事件，再去存這個程式自己的內容。這一輪不該算確定時，在監聽裡 `event.preventDefault()`。

再加一塊可收合的區域時，外層用 `section.credits.is-collapsed`，裡面放 `credits-head`、`button.credits-toggle`、`credits-body`。網址加 `?open=區塊id` 可以直接展開那一塊。

## 版號

見 [`VERSION.md`](VERSION.md)。

下一版：把 `app.config.js` 的 `version` 改成新版號，再在 `.github/release-requests/` 放一份同名的 json，推上 `main`。Actions 會打 tag、寫說明，並附上 zip。

## 檢查

```bash
node shell-logic.test.js
python -m unittest host_test.py
```
