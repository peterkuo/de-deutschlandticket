# de-deutschlandticket 專案知識庫

> 最後壓縮日期：2026-12-29
> 本檔為 `de-deutschlandticket` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後維持 ≤ 150 行）。

## 領域與參考關係（R223）

```knowledge-links
{"app":"de-deutschlandticket","domain":"calc-finance","secondary":["regional-de"],"families":["KNOWLEDGE-CALC-FINANCE"],"links":[{"source":"fr-quotient-familial","version":"v003","type":"reference","align":"(A) 類地區法規雙語架構、LAW_META 與預設拒絕隱私分享","triggers":["law-meta","privacy-share"],"differences":[{"item":"金額精度與跨年彈性","reason":"德國票價與 5% 折扣（59,85 €）精確至歐分（digits=2），並提供 2025/2026/2027+ 自訂票價切換","approval":"產品規格 M01"}]},{"source":"real-hourly","version":"v001","type":"reference","align":"1280x800 雙欄一屏工作台、四捨五入後判負號與撤回長條圖歸零","triggers":["workbench-ui","retraction"],"differences":[{"item":"無逆向二分求解器","reason":"通勤損益採精確有理數無條件進位（CEIL）求最小回本天數與 25% 補貼門檻","approval":"產品規格 M01"}]}]}
```

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人定案（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓德國混合辦公（Homeoffice）通勤族與企業員工在 1 秒內算清 **Deutschlandticket（58 € / 63 € / 2027+ 自訂）**、**VDV 25% 雇主免稅補貼斷崖（5% 額外折扣）**、**單程票＋週末區域休閒車資** 與 **地方交通聯盟月票（Verbund-Abo）** 的真實每月淨差額與回本進辦天數。

### 🏛️ 不可動憲法原則
1. **整數歐分精算（零 IEEE-754 浮點誤差）**：所有票價、5% VDV 折扣（`round_half_up(regular * 95 / 100)`）與十分位通勤天數一律透過 `calculator-kit` `BigInt` 運算。
2. **VDV 25% 法定斷崖精確呈現**：僅在 `jobticketProgram === true` 且 `employerSubsidyCents * 4 >= regularTicketCents`（2026 為 `≥ 15,75 €`）時給予 5% 發行價折扣（`59,85 €` → 員工實付 `44,10 €`；`15,74 €` 時為 `47,26 €`）。
3. **100% 本機離線與預設拒絕分享隱私**：未主動開啟 `#shareIncludeScenarioBtn` 前，分享內容絕不夾帶個人通勤天數、車資、雇主補貼或 `#` 參數。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-29`｜跨年票價調整韌性｜德國聯邦參議院與交通部長會議（VMK）可能於 2027 年後再次調整 D-Ticket 票價；內建 `2026 (63 €)`、`2025 (58 €)` 與 `2027+ / Eigener` 自訂歐分欄位，搭配 `2027-01-01` `#lawReview` 黃條提示，確保跨年後不鎖死、零改碼仍可精算 25% 門檻與 5% 折扣。
- `2026-12-29`｜不混算個人所得稅通勤扣除額（Entfernungspauschale § 9 EStG）｜§ 3 Nr. 15 EStG 免稅雇主補貼雖會沖減年終報稅的通勤里數扣除額，但實際稅負取決於個人邊際稅率與廣告費用總額（Werbungskostenpauschale 1.230 €），硬猜易誤導；故於說明區明確揭露邊界，不偽裝成稅務申報軟體。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-29`｜雙小數點輸入相容但嚴拒千分位｜票價與補貼上限 ≤ `500,00 €` 無需千分位，UI 解析器同時接受德式逗號 `15,75` 與句點 `15.75`，但嚴格拒絕 `1.000`、`1,000`、混用分隔符或超過 2 位小數（`15,755`），杜絕百倍放大誤算。
- `2026-12-29`｜切回固定年份時自動清除自訂票價草稿｜使用者若在 `custom` 模式輸入非法草稿後切回 `2026`/`2025`，`clearDraftsOnSelect` 自動清除隱藏欄位的無效草稿，避免畫面卡在隱藏錯誤態。

### 🚫 故意不做／已否決方案（Anti-Patterns）
- `2026-12-29`｜不做長途列車（ICE/IC/EC）或腳踏車／同行成人加購試算｜D-Ticket 法定僅適用全國二等艙區域與市區大眾運輸（ÖPNV/SPNV），各聯盟腳踏車附加票規則不一，混入主表會破壞 80/20 核心決策清晰度。

## 📥 第四層：近期討論收件區（待壓縮）

- `2026-12-29`｜完成 `v001` 初版建置、10 組法定與邊界 Oracles、R230 探針與雙端／列印／離線視覺實檢。
