# 專案交接 (`last-sliver`)

## 目標與使用情境
- 專案名稱：`last-sliver`（《斷崖一刀 LAST SLIVER》`v001 · Beta`）
- 目標：純靜態、零外部相依、桌機與手機單指即玩的幾何切割動作遊戲，核心機制為「較重者墜落＋瀕爆切斷半空衝擊回血＋GOD SLICE 黑白負片定格」。

## 使用者已確認的偏好、專案例外及原因
- 首發試玩版標記 `v001 · Beta`（`version.js` 為 `v001`，UI 顯示 `v001 · Beta`）。
- 保留 `webapp-kit` 底線：純靜態離線單檔、純文字 `by TaiOne`、MIT License、`site.js` GoatCounter 路徑 `/last-sliver/`、18 語系說明與工具外殼（遊戲內文案支援 `en` 與 `zh-TW` 雙語切換）。
- 深色高對比深空競技場風格（`#070b14`），畫布區 `touch-action: none`。

## 檔案分工、資料保存、版本與快取機制
- `engine.js`：純幾何與物理引擎（Mulberry32 種子 PRNG、Daily Seed、Sutherland-Hodgman 凸多邊形半平面切割、重量比較判定、凸包膨脹回血、島內加權隨機炸彈座標），支援瀏覽器與 Node 單元測試。
- `audio.js`：純 WebAudio 合成音效（拉刀蓄力氣流、普通／黃金／居合神斬金屬泛音、墜落呼嘯、半空低音爆裂衝擊波、瀕爆心跳、結束轟鳴），互動後啟動並附靜音鍵（存於 `localStorage` `last-sliver.muted`）。
- `app.js`：Canvas 2D 高幀率渲染、0 誤判刀線預覽、微慢動作能量條、120ms 黑白負片定格、極限殘血浮島剪影繪製、戰報複製／分享、無盡／每日模式與最佳紀錄保存（`last-sliver.best.*`）。
- `index.html` / `style.css` / `locales.js` / `site.js` / `sw.js` / `download.js` / `versions.js` / `version.js`：沿用 `webapp-kit` 離線快取、手動更新保護（`canApplyUpdate` 依 `isGameRunning()` 判斷）與單檔打包架構。

## 單檔離線版產生與驗收、授權和素材來源
- 以 `node tools/prepare-preview.mjs` 產生 `offline.html`，內含完整 MIT 授權與離線腳本，零外部連線與 CDN。
- 視覺、幾何與音效皆由程式原創生成，無第三方素材。

## 本機預覽、測試、建置及發布指令
```powershell
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：`https://github.com/peterkuo/last-sliver`（分支 `main`，Pages 來源 `main /`）
- 正式網址：`https://peterkuo.github.io/last-sliver/`

## 已測項目與結果、實機待測項目
- `node --test tools/verify.mjs`：18/18 PASS（含 18 國目錄名驗證）
- Node 幾何單元測試：覆蓋凸多邊形切割、面積守恆、重量天平（較重側墜落）、膨脹回血凸性與零 NaN 檢查
- 無頭瀏覽器煙霧測試：確認 `0 console.error`、`0 pageerror`、桌機 `1280×800` 與手機 `390×844` 均 0px 水平溢出
- 待實機確認：iOS Safari / Android Chrome 實際觸控劃刀手感與 WebAudio 音量平衡

## 已知限制與下一步
- v001 Beta 聚焦核心循環與手感；後續可視玩家回饋評估加入音效音量細調、每日排行榜匯出碼或更多特殊核種。
