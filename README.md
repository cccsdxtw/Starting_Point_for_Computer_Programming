# 共用起始點

新程式從這裡開始。這一頁已經帶好我們每次都要的東西，複製之後不用再重做一次，也不容易漏掉。

- 配色：白天 / 黑夜，選擇會記在這台電腦
- 收合 / 展開：製作名單、歷史版本，點標題列即可
- 製作名單 / 感恩專區：作者、贊助、BUG 回報
- 歷史版本：讀 GitHub release；點舊版會打開那一版的發行頁
- 檢查更新、自動更新：底欄左側
- 確定：底欄右側，交給這個程式自己的內容

人蔘產生器、排風扇溫度、OBS 工具、NearSay 用的就是這一套版面。

瀏覽器和 EXE 用的是同一份 `index.html`。差只在怎麼打開，還有發現新版時要做什麼。

## 瀏覽器還是 EXE

| | 瀏覽器 | EXE、自己的視窗 |
| --- | --- | --- |
| 頁面 | 同一份 | 同一份，包進程式裡 |
| 怎麼開 | 放到 GitHub Pages，或雙擊 `用瀏覽器開啟.bat` | 雙擊 `啟動.bat`。要做成 EXE 時，在 Windows 跑 `pyinstaller packaging/starter.spec` |
| 發現新版 | `browserUpdate` 是 `page` 就換到 `livePage`；否則打開發行頁 | 不把視窗換走。按「檢查更新」會用系統瀏覽器打開新的 EXE，沒有 EXE 就打開發行頁 |

頁面會先問 `/api/host`。有回答，就照那個宿主走；沒有（純網站或直接開檔案），就當成瀏覽器。`啟動.bat` 這台電腦如果沒有視窗套件，會先開在瀏覽器，更新方式仍是視窗那一種。要自己的視窗，先 `pip install pywebview`。

## 開新程式

1. 複製這個資料夾，改成新的專案名字。
2. 打開 `app.config.js`，改名字、`id`、版本、`repo`、製作名單。`id` 每個程式用不同的，白天黑夜和自動更新才不會互相蓋掉。
3. 程式本身寫在 `index.html` 的 `<main id="app">` 和 `app.js`。外殼的 `shell.css`、`shell.js`、`shell-logic.js` 留著。
4. 網站直接開 `index.html`。要在這台電腦跑，雙擊 `用瀏覽器開啟.bat` 或 `啟動.bat`。

底欄的「確定」會送出 `starter:apply`。`app.js` 聽這個事件，再去存你的設定。若這一輪不該算確定，在監聽裡 `event.preventDefault()`。

再加一塊可收合的區域時，照製作名單那段寫：外層 `section.credits.is-collapsed`，裡面 `credits-head`、`button.credits-toggle`、`credits-body`。外殼會自己接上收合。網址加 `?open=區塊id` 可以直接展開那一塊。

## 版本

`app.config.js` 的 `version` 是現在這一版，寫成 `v1.2.3` 這種。

`repo` 填 `擁有者/專案`。有 GitHub release 之後，歷史版本和檢查更新會讀最新 20 筆。讀不到時改看同目錄的 `releases.json`。還沒發 release 之前，歷史列表至少會列出 `version` 這一筆。

`browserUpdate` 只影響瀏覽器：

- `release`：自動更新只顯示有沒有新版；按「檢查更新」才打開發行頁。
- `page`：要另外填 `livePage`。發現新版就前往 `livePage?updated=版本`。

EXE 不看 `browserUpdate`。發行頁上若有 `.exe` 附件，視窗程式會打開那個安裝檔。

在歷史版本裡點「現在這一版」會留在這裡，並關掉自動更新。要再跟上，把底欄的自動更新勾回來。

## 檢查

```bash
node shell-logic.test.js
python -m unittest host_test.py
```

