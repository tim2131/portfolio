# 蔡岳樺 作品集

產品設計師作品集網站：作品展示廳、案例（問題 → 解法 → 畫面 → 設計系統）、參與專案全紀錄。

- 純靜態網站（Vue 打包後的檔案），直接用 GitHub Pages 發布，不需要建置步驟
- 網址路由使用 `#`（例如 `#/case/...`），放在任何子路徑都能正常開啟

## 結構

| 路徑 | 內容 |
| --- | --- |
| `index.html` | 入口 |
| `assets/` | 打包後的 JS／CSS |
| `covers/` | 各案例封面 |
| `cases/` | 各案例畫面：`v2/<代號>/` 主要畫面與三個設計決定，`arch/` 流程與架構圖 |
| `art/`、`screens/` | 首頁卡片與 3D 展示廳用的畫面；網站讀 `.webp`，同名的 `.jpg` 是原圖 |
| `certs/` | 首頁「學習與證書」的證書圖 |
| `src/` | 3D 展示廳原始碼 |

新增一件作品：文案寫在 `assets/cases.js`，基本資料與連結寫在 `assets/index-camp5a.js` 的作品清單，展示廳位置寫在 `assets/hall.json`，圖放進上面的資料夾。Figma 播放模式的起點編號（桌機、平板、手機）在 `assets/cases.js` 最下面的 `FIGMA_START`。

## 本機預覽

```bash
python3 -m http.server 8000
# 打開 http://localhost:8000
```

或用 Docker 開發環境：

```bash
docker compose -f docker-compose.dev.yml up                    # http://localhost:8090
docker compose -f docker-compose.dev.yml --profile hall3d up   # 同時監看 src/hall3d.src.js，存檔自動打包
```
