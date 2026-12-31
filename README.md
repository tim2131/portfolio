# 蔡岳樺 作品集

產品設計師作品集網站：3D 作品展示廳、十個案例（問題 → 做法 → 結果 → 設計決定 → 流程與架構 → 主要畫面）、參與專案全紀錄。

線上網站：https://tim2131.github.io/portfolio/

用 Vue 3、Three.js、Vite 寫成，編譯成靜態檔案，由 GitHub Pages 直接發布。

## 開始

```bash
npm ci
npm run dev      # http://localhost:5173，存檔後畫面自動更新
npm run build    # 編譯到 index.html 和 assets/，這兩個要一起提交
npm run check    # 排版、每一頁在五種螢幕上的檢查、3D 展示廳的檢查
```

沒有裝 Node 可以用 Docker：`docker compose -f docker-compose.dev.yml up`，打開 http://localhost:8090 。

## 結構

```
web/                 網站原始碼（要改東西都在這裡）
  content/           所有文字和資料，改文案只需要動這個資料夾
    works/           一件作品一個檔案；index.js 決定順序和分組
    record.js        做過的專案清單，21 所、63 套這些數字都從這裡算
    profile.js       自我介紹；certificates.js 證書；navigation.js 選單
    hall.js          把作品整理成展示廳要的格式
  views/             首頁、案例頁
  components/        頁首、作品卡、專案清單、看大圖…；case/ 是案例頁的各個區塊
  hall3d/            3D 展示廳。Hall3D.js 組合，parts/ 每個檔案負責一塊
    parts/           room 房間、gates 展區的門、exhibits 展品、route 路線、
                     hud 說明卡和導覽、controls 操作、render 畫面更新
    transfer.js      從展廳的畫走進案例頁的轉場
  lib/               共用的小功能：跳到某一區、目前看到哪一區…
  styles/            顏色（palette）、字級和共用樣式（base）、案例頁（case）
tests/               自動檢查
tools/               產生流程圖、企劃書 PDF、LOGO 檔案的程式

art/ screens/        首頁卡片和展示廳的畫面
cases/               案例截圖：v2/<代號>/ 主要畫面和三個設計決定，arch/ 流程與架構圖，brand/ LOGO
certs/ proposals/    證書、企劃書 PDF
index.html assets/   編譯結果，不要直接改
design-system/       「教育機構系統設計規範」的網站，原始碼在 design-system-src/
```

## 常做的事

**新增一件作品**：在 `web/content/works/` 複製一個檔案改內容，圖放進 `art/`、`screens/`、`cases/`，再加進 `works/index.js` 的分組。首頁、展示廳、案例頁和「下一件作品」都會自動出現。

**還沒要公開的作品**：把代號放進 `works/index.js` 的 `DRAFT`，平常看不到；自己要看時網址加 `?preview`（例如 `/portfolio/?preview#/`）。

**新增一個參與過的專案**：在 `web/content/record.js` 加一行，所有數字會自動更新。

**換掉 `cases/` 裡的圖**：把 `web/lib/case-image.js` 的 `VERSION` 加一，瀏覽器才會抓新的。

**企劃書 PDF**：文字在 `tools/proposal/<代號>.cjs`，執行 `node tools/proposal/build.cjs <代號> <畫面資料夾>`，會順便檢查有沒有字超出頁面。

**流程與架構圖**：內容在 `tools/arch/<代號>.cjs`，執行 `node tools/arch/arch.cjs <代號>`。

**森活營家的 LOGO 和標準字**：向量原稿在 `tools/brand/`，執行 `python3 tools/brand/camp5.py` 產生案例頁用的檔案。
