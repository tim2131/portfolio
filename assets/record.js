// 首頁「做過的專案」：完整清單。數字都從這裡算出來，不要在別的地方手寫。
// 新增一個專案就加一行；單位因為保密約定用代號。print 是平面設計，不算進「系統與網站」
;(() => {
  const groups = [
    { group: '大專院校與高中', items: [
      { org: '北部國立大學 A', name: '行動 APP', role: 'UI／UX', scope: '校園資訊整合、多模組首頁' },
      { org: '北部國立大學 A', name: '失物招領系統', role: 'UI／UX', scope: '拾獲登錄、認領審核' },
      { org: '北部國立大學 A', name: '資安數位學習平台', role: 'UI／UX', scope: '課程、測驗、學習紀錄' },
      { org: '北部國立大學 A', name: '宿舍暨停車場申請與管理系統', role: 'UX、資訊架構、UI', scope: '含 Sitemap；多身分申請審核' },
      { org: '北部國立大學 A', name: '交換生系統', role: 'UI／UX', scope: '申請、審核、媒合' },
      { org: '北部國立大學 A', name: '校級外派交換學生甄選系統', role: 'UX、資訊架構、UI', scope: '含後台 wireframe 調整' },
      { org: '北部國立大學 A', name: '高教深耕計畫專案管考平台', role: 'UX、資訊架構、UI', scope: '含 Sitemap；計畫進度管考' },
      { org: '北部國立大學 B', name: '圖書資訊處網站改版', role: 'UI／UX', scope: '資訊架構重整、RWD' },
      { org: '北部國立大學 B', name: '學生離校系統', role: 'UI／UX', scope: '多單位簽核流程' },
      { org: '北部國立大學 B', name: '請假系統', role: 'UI／UX', scope: '假別規則、代理人、簽核' },
      { org: '北部國立大學 B', name: '場地租借系統', role: 'UI／UX', scope: '檔期查詢、申請、審核' },
      { org: '中部國立科技大學 A', name: '行動學習服務（學生端／導師端）', role: 'UX、使用者訪談、UI', scope: '三版迭代；含訪談畫面規劃' },
      { org: '中部國立科技大學 A', name: '校園 APP', role: 'UI／UX', scope: '行動服務整合' },
      { org: '中部國立科技大學 A', name: '緊急通報系統', role: 'UI／UX', scope: '通報、派案、狀態追蹤' },
      { org: '中部國立科技大學 A', name: '住宿關懷系統', role: 'UI／UX', scope: '關懷紀錄、輔導追蹤' },
      { org: '北部私立大學 A', name: '經濟不利生獎助金申請平台', role: 'UI／UX', scope: '資格審查、文件上傳、多級審核' },
      { org: '北部私立大學 A', name: '住宿關懷系統', role: 'UI／UX', scope: '同一套系統適配第二所學校的需求差異' },
      { org: '南部國立大學 A', name: '智慧排課與分班系統', role: 'UX、流程設計、UI', scope: '含完整流程圖；排課與衝堂處理' },
      { org: '南部國立大學 A', name: '公版網站維護', role: '前端維護', scope: '資安檢測後的修正、檔案與連結整理' },
      { org: '北部國立大學 C', name: '交換生系統', role: 'UI／UX', scope: '申請、審核、後台管理' },
      { org: '北部國立大學 D', name: '智慧行動服務', role: 'UI／UX', scope: '行動端校園服務' },
      { org: '北部國立大學 E', name: '場地租借專區', role: 'UI／UX', scope: '兩版；檔期查詢、申請、審核' },
      { org: '北部國立大學 F', name: '學務資訊平臺', role: 'UI／UX', scope: '學務作業整合' },
      { org: '北部國立大學 G', name: '行動化服務系統 2.0', role: 'UI／UX', scope: '遠距學習行動服務改版' },
      { org: '北部國立大學 G', name: 'APP 首頁設計', role: 'UI／UX', scope: '首頁資訊架構' },
      { org: '中部國立大學 A', name: 'AI 智慧教學助理系統', role: 'UI／UX', scope: '教學輔助與對話介面' },
      { org: '北部私立大學 B', name: '高教深耕計畫網', role: 'UI／UX', scope: '計畫成果展示與管理' },
      { org: '北部私立大學 B', name: 'SDGs 填報管控系統', role: 'UI／UX', scope: '指標填報、進度管控' },
      { org: '北部私立科技大學 A', name: '經濟不利學生安心就學輔導系統', role: 'UI／UX', scope: '資格審查、輔導紀錄' },
      { org: '北部私立科技大學 B', name: '影音分享平台', role: 'UI／UX', scope: '上傳、分類、權限管理' },
      { org: '北部私立科技大學 B', name: '校園 APP', role: 'UI／UX', scope: '行動服務整合' },
      { org: '中部國立科技大學 B', name: '雲端教室借用系統', role: 'UI／UX', scope: '檔期查詢、借用審核' },
      { org: '中部國立科技大學 B', name: 'SSO 單一登入', role: 'UI／UX', scope: '跨系統身分整合介面' },
      { org: '北部私立大學 C', name: '資管系形象網站', role: 'UI／UX', scope: '系所形象與招生資訊' },
      { org: '北部私立大學 C', name: '研究所與學程網站', role: 'UI／UX、WordPress 建置', scope: '沿用同一套版型，調整成兩個單位的內容' },
      { org: '北部私立大學 C', name: '生命科學系網站', role: 'UI／UX', scope: '系所介紹、師資與最新消息' },
      { org: '北部私立大學 C', name: '會計系網站', role: 'UI／UX、WordPress 建置', scope: '中英文多站台；師資、課程與最新消息' },
      { org: '中部私立科技大學 A', name: '首頁改版與校慶專頁', role: 'UI／UX', scope: '形象首頁、活動專頁' },
      { org: '東部私立科技大學 A', name: '校園 APP', role: 'UI／UX', scope: '行動服務整合' },
      { org: '北部私立科技大學 C', name: 'USR 大學社會責任專區', role: 'UI／UX', scope: '計畫成果呈現' },
      { org: '中部私立科技大學 B', name: '校園服務入口', role: 'UI／UX', scope: '把校內各系統整合成一個入口' },
      { org: '中部私立大學 A', name: 'LINE LIFF 校園服務', role: 'UI／UX', scope: 'LINE 內嵌網頁服務' },
      { org: '北部私立高中 A', name: '官方網站改版', role: 'UI／UX、WordPress 建置', scope: '中英文多站台、資訊架構重整、RWD' },
    ] },
    { group: '政府機關', items: [
      { org: '中央教育主管機關', name: '全國教育獎項頒獎系統', role: 'UX、資訊架構、UI', scope: '跨年度多版本迭代；提名、評審、頒獎流程' },
      { org: '中央教育主管機關', name: '資安人才培訓平台', role: 'UI／UX', scope: '課程、認證、機構管理' },
      { org: '中央體育主管機關', name: '運動產業資料庫網站', role: 'UI／UX', scope: '資料檢索與視覺化呈現' },
      { org: '縣市政府 A', name: '教育專案管理系統', role: 'UX、資訊架構、UI、前端畫面', scope: '規模最大的一案；多層級專案管考' },
      { org: '縣市政府 A', name: '教育協作平台', role: 'UI／UX', scope: '三版；含客戶需求變更後的改版' },
      { org: '縣市政府 A', name: '徵稿平台', role: 'UI／UX', scope: '投稿、評選、公告' },
      { org: '縣市政府 A', name: '適性學習人工智慧系統', role: 'UI／UX', scope: '學習診斷與推薦' },
      { org: '縣市政府 B', name: '實驗教育資源網', role: 'UI／UX', scope: '資源檢索、申請、公開查詢' },
      { org: '公部門專案', name: '轉型正義教育資源網', role: 'UI／UX', scope: '教育資源檢索與專題呈現' },
      { org: '公部門專案', name: '國考 AI 平台', role: 'UI／UX', scope: '考題檢索與 AI 輔助' },
      { org: '公部門專案', name: '良民證 AI 申辦', role: 'UI／UX', scope: '線上申辦流程簡化' },
      { org: '縣市政府 C', name: '資訊主管機關網站改版', role: '版型設計', scope: '前一份工作駐點期間' },
      { org: '縣市政府 C', name: '各機關網站整合平台', role: '網站維運、無障礙修正', scope: '駐點處理各機關的網站問題，撰寫操作手冊' },
    ] },
    { group: '法人、醫療與企業', items: [
      { org: '語言教育企業', name: '英語檢定練習平台', role: 'UI／UX、前端畫面、API 串接', scope: '全新專案；兩版比稿；手機版與平板版共 50 餘張畫面' },
      { org: '公立醫學中心', name: '癌症登錄系統', role: 'UI／UX', scope: '臨床資料登錄與查詢' },
      { org: '資訊產業公協會', name: '官方網站改版', role: 'UI／UX', scope: '資訊架構與視覺改版' },
      { org: '數位服務新創', name: 'LINE APP 服務', role: 'UX、資訊架構、UI、原型', scope: '含 Sitemap、Wireframe、儲值流程' },
      { org: '教育科技企業', name: '開放式課程管理平臺', role: 'UI／UX', scope: '課程上架、學習管理' },
    ] },
    { group: '公司內部', items: [
      { org: '任職公司', name: '公司官網', role: 'UI／UX', scope: '兩版；形象網站、產品介紹與最新消息' },
      { org: '任職公司', name: 'SMF 產品改版', role: 'UI／UX', scope: '產品介面改版' },
      { org: '任職公司', name: '產品 LOGO 與 DM', role: '平面設計', scope: '品牌識別與行銷物料', print: true },
      { org: '任職公司', name: '科技展背板、易拉展與贈品', role: '平面設計', scope: '參展用的大型輸出與印刷完稿', print: true },
      { org: '任職公司', name: '服務建議書封面與提案畫面', role: '平面設計', scope: '配合 PM 參與比稿', print: true },
    ] },
  ]

  const all = groups.flatMap((g) => g.items)
  const units = (items) => [...new Set(items.map((x) => x.org))]
  const [school, gov, corp, own] = groups.map((g) => g.items)
  const colleges = units(school).filter((o) => o.includes('大學')).length
  const highs = units(school).length - colleges
  const systems = all.filter((x) => !x.print).length
  const outside = gov.length + corp.length

  groups[0].note = `${colleges} 所大專院校、${highs} 所高中`
  groups[1].note = '中央部會、縣市政府與公部門專案'
  groups[2].note = `${units(corp).length} 個單位`
  groups[3].note = `${own.filter((x) => !x.print).length} 個網站與產品，其他是平面設計`

  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
  const table = (items) =>
    units(items)
      .map((org) => {
        const rows = items.filter((x) => x.org === org)
        const list = rows.map((x) => `<li><b>${esc(x.name)}</b><span>${esc(x.role)}</span><p>${esc(x.scope)}</p></li>`).join('')
        return `<div class="rec-unit"><h4>${esc(org)}</h4><ul>${list}</ul></div>`
      })
      .join('')
  const html = groups
    .map(
      (g, i) => `<details class="rec-cat"${i === 0 && innerWidth > 600 ? ' open' : ''}><summary><span class="no mono">0${i + 1}</span><h3>${g.group}</h3><em class="mono">${g.items.length} 件</em><span class="nt">${g.note}</span><i aria-hidden="true"></i></summary><div class="rec-body">${table(g.items)}</div></details>`,
    )
    .join('')

  window.RECORD = {
    groups, html, colleges, systems, outside, total: all.length,
    stats: [
      { v: String(colleges), k: '所大專院校' },
      { v: String(systems), k: '套系統與網站' },
      { v: String(outside), k: '件政府、法人與企業專案' },
      { v: '2022', k: '年起從事資訊業' },
    ],
    line: `${colleges} 所大專院校、${outside} 件政府與企業專案，一共參與 ${systems} 套系統與網站。`,
  }

  // 從展示廳或作品區點「看完整清單」過來：四類全部打開
  document.addEventListener('click', (e) => {
    if (e.target.closest('.card.anchor')) window.RECORD.openAll()
  })
  window.RECORD.openAll = () => document.querySelectorAll('#record .rec-cat').forEach((d) => { d.open = true })
})()
