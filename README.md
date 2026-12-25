# 斷崖一刀 LAST SLIVER (`v001 · Beta`)

**Slice your floating island — the heavier half plunges into the abyss.**  
**單指劃開浮島，較重的那一半墜落深淵；在炸彈瀕爆瞬間切落，用半空衝擊波把主島撐大回血！**

- 線上遊玩：<https://peterkuo.github.io/last-sliver/>
- 類型：純靜態離線幾何動作網頁遊戲（零外部 CDN、純 WebAudio 合成音效）
- 作者：TaiOne · MIT License

## 核心玩法

1. **較重者墜落（反逃課天平）**：拖曳劃出一道貫穿浮島的直線刀光，以 Sutherland-Hodgman 凸多邊形半平面演算法精確切開。每顆炸彈皆帶有顯著重量，總重量（島嶼面積＋該側炸彈重量）**較重的一半會直接墜入深淵**。
2. **0 誤判預覽與微慢動作**：按住拖曳瞄準時自動進入微慢動作，系統即時將即將墜落的較重側變暗、微沉、標示紅線與重量百分比，絕不誤殺主島。
3. **極限回血（膽小鬼賽局）**：
   - 炸彈在島上倒數歸零或浮島縮至 `< 8%` → 遊戲結束。
   - 在炸彈倒數 **`≤ 0.8s`** 時將其切落，半空引爆的衝擊波會反向把主島膨脹撐大回血。
   - 在 **`≤ 0.25s`** 完成極限切斷，觸發 **120ms 動漫黑白負片定格（Impact Frame）＋ `GOD SLICE!`**，大幅回血並將場上其餘炸彈震退延時！
4. **模式與病毒分享**：支援 **無盡模式（Endless）** 與 **每日同島（Daily Seed）**，結算畫面繪製本局「極限殘血浮島剪影」與最低逆轉存活面積%，支援一鍵複製戰報與分享。

## 本機預覽與驗證

```powershell
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
