# 共用起始點

新程式從這裡開始。這一頁已經帶好我們每次都要的東西，複製之後不用再重做一次，也不容易漏掉。

- 配色：白天 / 黑夜，選擇會記在這台電腦
- 收合 / 展開：製作名單、歷史版本，點標題列即可
- 製作名單 / 感恩專區：作者、贊助、BUG 回報
- 歷史版本：讀 GitHub release；點舊版會打開那一版的發行頁
- 檢查更新、自動更新：底欄左側
- 確定：底欄右側，交給這個程式自己的內容

人蔘產生器、排風扇溫度、OBS 工具、NearSay 用的就是這一套版面。

## 開新程式

1. 複製這個資料夾，改成新的專案名字。
2. 打開 `app.config.js`，改名字、`id`、版本、`repo`、製作名單。`id` 每個程式用不同的，白天黑夜和自動更新才不會互相蓋掉。
3. 程式本身寫在 `index.html` 的 `<main id="app">` 和 `app.js`。外殼的 `shell.css`、`shell.js`、`shell-logic.js` 留著。
4. 用瀏覽器開 `index.html`，或先在資料夾裡跑一個靜態伺服器。檢查更新要連 GitHub，用伺服器開比較穩。

底欄的「確定」會送出 `starter:apply`。`app.js` 聽這個事件，再去存你的設定。若這一輪不該算確定，在監聽裡 `event.preventDefault()`。

再加一塊可收合的區域時，照製作名單那段寫：外層 `section.credits.is-collapsed`，裡面 `credits-head`、`button.credits-toggle`、`credits-body`。外殼會自己接上收合。網址加 `?open=區塊id` 可以直接展開那一塊。

## 版本

`app.config.js` 的 `version` 是現在這一版，寫成 `v1.2.3` 這種。

`repo` 填 `擁有者/專案`。有 GitHub release 之後，歷史版本和檢查更新會讀最新 20 筆。讀不到時改看同目錄的 `releases.json`。還沒發 release 之前，歷史列表至少會列出 `version` 這一筆。

`updateStyle`：

- `release`：給本機或桌面程式。自動更新只顯示有沒有新版；按「檢查更新」才打開新版的 GitHub 發行頁。
- `page`：給會整頁換掉的網站。要另外填 `livePage`。發現新版就前往 `livePage?updated=版本`。

在歷史版本裡點「現在這一版」會留在這裡，並關掉自動更新。要再跟上，把底欄的自動更新勾回來。

## 檢查

```bash
node shell-logic.test.js
```
