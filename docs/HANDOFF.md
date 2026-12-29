# de-deutschlandticket 接手紀錄

## 版本與發布狀態

- 目前版本：`v001`（`Beta`，`(A)` 類地區硬法規 `DE`，介面語系 `de` / `en`，公開目錄 `tools/directory-names.json` 18 語全齊）
- 狀態：已完成 `calculator-kit` 整數歐分精算引擎編譯、10 組法定／邊界獨立 Oracles、R230 探針、`verify-calc-app.mjs --smoke`（8/8 關，`0 error / 0 warn`）與 4 張 Chrome CDP 視覺實檢（桌機 `1280×800`、手機 `390×844`、A4 列印 `794×1123`、離線單檔 `offline.html`）；**待獨立評審團 2.1 驗收與常駐 GH 發布員單線建倉發布**。
- 公開清單 1 行介紹草稿：德國 Deutschlandticket（2025 58€／2026 63€／2027+ 自訂）與 VDV 25% Jobticket 雇主免稅補貼、混合辦公通勤損益平衡天數離線精算器。

## 施工前查核與適用條件

- [測試範圍與裝置矩陣](../tools/test-profile.json)（`status: "confirmed"`, `checkedVersion: "v001"`, `device: "general"`）：已由 `node ../webapp-kit/tools/test-profile.mjs . --require-confirmed` 驗證通過。
- R223 知識連結收件匣查核：`node ../webapp-kit/tools/knowledge-links.mjs inbox de-deutschlandticket` 查無未結跨案回條；已於 [知識庫](KNOWLEDGE.md) 宣告領域關係。
- 法規中繼與跨年提示（`R130`/`R196`）：`calc.js` 匯出 `LAW_META`（`region: 'DE'`, `taxYear: 2026`, `effectiveFrom: '2025-01-01'`, `reviewDue: '2027-12-01'`, `authority: 'Bundesministerium für Digitales und Verkehr (BMDV) / VDV'`, `officialUrl: 'https://www.bahn.de/angebot/regio/deutschland-ticket'`）；已內建 2025（`58,00 €`）、2026（`63,00 €`）、2027 官方公告價（`66,80 €`）與獨立 `Eigener` 自訂票價四種模式。
- 免責三要素雙錨點：主畫面 `#disclaimerShort` 與「？」彈窗內皆明確標示「僅供本機試算參考、非法律／稅務／票務正式意見、2025–2027 BMDV / VDV 與 § 3 Nr. 15 EStG 來源（免稅上限為實際車票發行價且須為額外於工資給付）」。
- 評審團 2.1（90/100）與 Codex 複核修正：已區分「相對全部替代方案 Break-Even」與「僅相對單次票 Break-Even」（當地方 Verbund-Abo 低於員工自付額時明確標示 `Nie ggü. Abo` 不再矛盾宣稱可回本）、`#apply25PctBtn` 改為 `applyMutation` 局部更新且在任何欄位有非法草稿時停用（絕不覆蓋其他欄位非法草稿或偷存檔）、區分 `appliedSubsidyCents` 與 `excessSubsidyCents`（超額補助不計入 § 3 Nr. 15 EStG 免稅並載明額外給付要件）、補齊 2027 官方 `66,80 €` 選項與永久 Oracles（共 13 組 Oracles），並將 0.1 天進位文案改為 `mind. {tenths} d`。

## 實測證據與合規防線

- **精算與邊界驗證（10 Oracles + R230 Probes）**：
  1. 2026 自費 `63,00 €`（12 天 × `6,80 €` + `14,00 €` 休閒 = `95,60 €` vs `86,00 €` 地方月票）→ 月省 `+23,00 €`（年省 `+276,00 €`），Break-Even `8` 天（精確 `7,3` 天）。
  2. **2026 VDV Jobticket 25% 法定斷崖（`15,75 €` 補貼）** → 解鎖 5% 折扣（發行價 `59,85 €`，省 `3,15 €`），員工實付 **`44,10 €`**。
  3. **低於 25% 門檻 1 歐分（`15,74 €` 補貼）** → 無 5% 折扣，員工實付 **`47,26 €`**（差 1 分跳升 `3,16 €`，介面主動提示差額）。
  4. 2025 歷史費率 `58,00 €` + `14,50 €`（25%）→ 發行價 `55,10 €`，員工實付 `40,60 €`。
  5. 雇主全額補貼（`60,00 €`）→ 實付 `0,00 €`、0 天即回本。
  6. 遠距每週 1 天進辦公室（4 天 × `5,40 €` = `21,60 €`）→ `−41,40 €/月` 明確標示單程票更划算。
  7. 單日通勤車資 `0,00 €` 且淨成本 > 0 → `breakEvenPossible = false` 零除防護。
  8. 2027+ 自訂票價 `69,00 €` + `17,25 €`（25%）→ 發行價 `65,55 €`，實付 `48,30 €`。
- **預設拒絕隱私與撤回衛生**：未勾選 `#shareIncludeScenarioBtn` 時，分享僅含公開工具簡介與乾淨網址（零個人車資、補貼或損益數字）；輸入非法字串（如 `1.000`、`15,755`、空白、負數）立即撤回讀數為 `—`、三條比較長條圖歸零 `0%`、停用分享／複製／CSV／列印且絕不寫入 `localStorage`。
- **雙端與列印／離線截圖實測（Chrome CDP）**：
  - 桌機 `1280×800`：左輸入右結果雙欄一屏完整呈現，無垂直尋寶或水平溢位。
  - 手機 `390×844`：頂列單行 ≤ 52px（`#language` 收於「？」頂端），首屏直見月省金額與比較條。
  - 列印 `794×1123`（`@media print`）與單檔 `offline.html`：版面乾淨無互動殘影、離線零外部請求。
