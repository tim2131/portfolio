# 教育機構系統設計規範 EDS

給學校與公部門系統用的設計規範與 React 元件庫：多角色申請審核、表單、資料表格、狀態標籤。
線上文件：<https://tim2131.github.io/portfolio/design-system/>

- 15 個元件、3 個頁面模式（申請表單、審核清單、審核詳情）、3 套學校主題（深青藍、墨綠、酒紅）
- 線上試用：學生、導師、系辦三種身分的請假審核流程（資料只存在瀏覽器）
- 所有顏色組合通過 WCAG 2.1 AA；元件照 WAI-ARIA 規範支援鍵盤與螢幕閱讀器
- 設計變數與 Figma 變數同名：`--eds-primary-600` ↔ `primary/600`

## 開發

```bash
npm install
npm run dev     # 本機文件網站
npm run build   # 型別檢查＋輸出到 dist/（相對路徑，可放在任何子資料夾）
```

## 結構

```
src/lib/    元件庫：tokens.css（設計變數）、components.css、React 元件
src/docs/   文件網站：頁首、側欄、搜尋、本頁內容、各頁內容與線上試用
```

畫面中的人名與資料皆為虛構。以 AI 協作開發。
© 2026 蔡岳樺 Tim Tsai
