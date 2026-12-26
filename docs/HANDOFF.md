# 專案交接 (`last-sliver`)

## 目標與使用情境
- 專案名稱：`last-sliver`（《斷崖一刀 LAST SLIVER》`v002 · Beta`）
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
- `v002`（2026-12-26 依 `docs/REVIEW.md` 修繕）：
  - **操作容錯（Top 1）**：新增安全取消揮刀機制（拖回起點 24px 取消環、第二指點擊、滑鼠右鍵、`Esc` 鍵皆可取消並繪製取消環提示）；`engine.js` 的 `evaluateSlice` 區分 `reason: 'thin'`／`'miss'`，過薄或未切中改以紅色虛線＋短標回饋，`<8%` 必死切法加註紅線警告；`step()` 重心回中時同步平移 `dragStart`/`dragCurr`；`triggerMidairBlast()` 後清除已引爆的 `piece.bombs`；紫色重核補上雙外環與 `HEAVY`/`重核` 標記。
  - **純淨頂欄與誠實語系（Top 2 & R100）**：將 `#language` 移入 `<dialog>` 頂部並誠實列出已完整翻譯的語系（`auto`、`en`、`zh-TW`）；`#muteBtn` 改為單色 inline SVG 喇叭（移除 emoji）；`#version` 改為純文字；手機端保留 `by TaiOne`；全按鈕（`.icon-btn`、`.pill`、`.btn-ghost`）落實 `--tap-min: 44px` 並縮減手機端 `--top-gap` 釋放戰場高度。
  - **零遮罩首刀即教學與防誤觸（Top 3 & R098/R099）**：移除 `#startOverlay` 全螢幕模糊遮罩與三條長文牆，改為首屏直接露出浮島＋暫停倒數引導炸彈＋非阻擋底部 `#startDock`（首刀不限時預覽、鬆手有效斬擊即開局）；激戰中切換模式改為二次點擊確認＋Top Layer Toast（`popover="manual"`）；修復 `shareReport()` 遇到 `AbortError` 時不再誤覆寫剪貼簿，且不支援 `navigator.share` 的桌機自動隱藏重複的 `#shareBtn`。
- 驗證結果（`v002`）：
  - `node --test tools/verify.mjs`：18/18 PASS（含 `offline.html` 一致性、18 國目錄名驗證）
  - `node ../webapp-kit/tools/stability-lint.mjs last-sliver`：PASS（0 error, 0 warn）
  - `node ../webapp-kit/tools/stability-smoke.mjs last-sliver`：PASS（5/5 gates，含桌機/手機直橫向零溢出與離線自癒）
  - Node 幾何單元檢核：PASS（覆蓋 `miss` / `thin` / `godCount` 與重量天平判定）
- 待實機確認：iOS Safari / Android Chrome 實際觸控劃刀、拖回取消環與雙指取消手感

## 已知限制與下一步
- v002 Beta 已完成 `docs/REVIEW.md` Top 3 與關鍵 Bug 修繕；後續可視玩家回饋評估加入戰績剪影 PNG 圖卡匯出或更多特殊核種。
