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
| `cases/` | 各案例畫面截圖（`camp5/` 森活營家、`sched/` 智慧排課與分班系統、`E*` 英語 App） |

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
