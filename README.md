# 客語微時光 HakkaMicro

給上班族的客語情境微課程 Web／PWA。先完成主修腔調、聽說自評與每日目標設定，再從職場、家庭、生活消費和認證暖身選擇練習。

## 專案結構與架構

| 路徑 | 用途 |
| --- | --- |
| `public/` | 繁中響應式介面、PWA manifest、Service Worker、瀏覽器錄音 |
| `server.mjs` | Node.js HTTP／JSON API、同源靜態檔、訪客工作階段、複習排程 |
| `db/` | SQLite／PostgreSQL 共用 schema 和種子資料 |
| `test/` | API 整合測試，涵蓋匿名隔離、複習更新和重送去重 |
| `render.yaml` | Render Web Service、PostgreSQL、健康檢查與部署觸發條件 |
| `.github/workflows/ci.yml` | 語法檢查與 SQLite／PostgreSQL 測試 |

單一 Web Service 提供同源前端和 API，瀏覽器不需要跨域授權。學習者透過每個瀏覽器自己的 HttpOnly 訪客 Cookie 識別。紀錄保存在資料庫，清除 Cookie 後會建立新的訪客身分。錄音保留在當前畫面，切換畫面或重整後清除。

## 本地啟動與測試

需要 Node.js 24。沒有 PostgreSQL 時會自動使用本地 SQLite，資料存於 `data/hakkamicro.sqlite`。若要自訂 PORT 或使用 PostgreSQL，複製 `.env.example` 為 `.env` 並填寫設定。請先建立 PostgreSQL 空資料庫，應用程式會在啟動時自動遷移並匯入種子。

```sh
npm install
npm run build
npm test
npm run dev
```

在瀏覽器開啟 [本地 HakkaMicro](http://localhost:3000)。也可以執行 `npm start`。SQLite 模式只用 Node 內建模組，無法連 npm registry 時可直接執行後三個指令。若要在測試中使用 PostgreSQL，將 `TEST_DATABASE_URL` 設為專用測試資料庫的連線字串後執行 `npm test`。

## 練習與教材

- 六種腔調可以設為偏好。四縣與海陸各有四個情境教材，選其他腔調時畫面會標示可用的教材腔調。
- 選義和口說自評各自記錄。答錯或自評需要練習時，今日重新排入複習。答對或自評熟練後，依序延至 1、3、7、14、30 天後。連續學習依台北日期計算。
- 教育部試聽連結提供種子內容的外部發音參考。種子資料尚未附可在站內播放的示範音檔，因此選義題以看句模式呈現。自有或獲授權的音檔可放在 `public/audio/`，並在新 SQL 遷移中更新 `variants.audio` 為 `/audio/檔名.mp3`，播放器便會提供原速和慢速。
- 跟讀有情境提示、錄音回放和自評。使用瀏覽器麥克風需在 localhost 或 HTTPS 開啟。此版本的口說沒有自動發音評分或 AI 角色對話。
- 已快取的介面和教材可離線瀏覽。更新設定和同步進度需要連線。瀏覽器支援時可安裝到主畫面。

教材來源：[教育部臺灣客語拼音學習網](https://happyhakka.moe.edu.tw/Advanced/qa_q1.html)、[教育部臺灣客語辭典](https://hakkadict.moe.edu.tw/search_result/?id=22950)。

## REST API

| 方法與路徑 | 用途 |
| --- | --- |
| `GET /health` | 資料庫正常時回傳 `{"status":"ok"}` |
| `GET /api/catalog` | 腔調、課程、句型及發音資料 |
| `GET /api/today` | 訪客設定、當日應複習句型、連續天數及分腔聽說統計 |
| `PUT /api/settings` | JSON 欄位為 `accent`、`listening`、`speaking`、`minutes` |
| `POST /api/attempts` | JSON 欄位為 UUID v4 `id`、`phrase`、`accent`、`listening`、`speaking` |

聽說程度用 `new`、`some`、`confident`。作答結果用 `0`、`1`，略過可傳 `null`。同一訪客重送同一作答 ID 只記一次。

## GitHub 與 Render

先在 GitHub 建立空白 repo，從包含 `package.json` 和 `render.yaml` 的目錄執行：

```sh
git init -b main
git add .
git commit -m "Initialize HakkaMicro"
git remote add origin https://github.com/YOUR_ACCOUNT/YOUR_REPO.git
git push -u origin main
```

1. 在 Render Dashboard 建立 Blueprint，連接該 GitHub repo 並選擇 `main`。
2. 確認 Web Service 與受管 PostgreSQL 方案後部署。此 Blueprint 選用 Singapore 的免費 Web Service 和付費 PostgreSQL `0.1c-256mb`。
3. Render 透過 `fromDatabase` 注入 `DATABASE_URL`。啟動時應用程式按檔名順序套用 SQL，每個遷移只執行一次。新增遷移時，在 `openDatabase` 的遷移檔清單登記新檔名。
4. 部署完成後，打開服務網址與 `/health`。完成一次設定及課程，再重開頁面確認進度已保留。

Blueprint 的後續自動部署會等 GitHub CI 通過。可依 [Render Blueprint 文件](https://render.com/docs/blueprint-spec) 使用 `render blueprints validate render.yaml` 驗證 YAML。
