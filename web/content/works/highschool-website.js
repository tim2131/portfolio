export default {
  // 介紹：首頁卡片、展示廳說明卡、案例頁開頭都讀這裡
  slug: 'highschool-website',
  kicker: 'WordPress 多站台 · 已上線，後台可以試用',
  title: '禾川高中 WordPress 網站',
  summary:
    '中英文各 36 頁的高中網站。處室老師自己發公告、放相簿、改首頁，不用找工程師；線上可以一鍵進後台試改，每位訪客改的都是自己那一份。',
  image: 'art/hc.webp?v=2',
  role: '資訊架構、UI 設計、WordPress 佈景主題與 Elementor 元件開發',
  period: '2026 / 12',
  tools: 'Figma、WordPress 多站台、OceanWP 子主題、Elementor、PHP、JavaScript、Docker、Vercel',
  links: {
    site: 'https://hechuan-highschool.vercel.app',
    admin: 'https://hechuan-highschool.vercel.app/demo',
    prototype:
      'https://www.figma.com/proto/5uXfauQfeGuZQADjs2vlKD/?node-id=40-166586&starting-point-node-id=40%3A166586&page-id=1%3A2&scaling=scale-down-width&content-scaling=fixed&hide-ui=1',
    figma: 'https://www.figma.com/design/5uXfauQfeGuZQADjs2vlKD/',
  },

  // Figma 播放模式的起點 [頁面編號, 畫面編號]：依看的裝置直接開對應的版本
  figmaStart: { desktop: ['1:2', '40:166586'], tablet: ['7:81920', '40:186709'], phone: ['9:119627', '40:207096'] },

  // 展示廳：device 是展示方式（app＝手機展示櫃），screens 是輪播的畫面
  hall: {
    screens: [
      'screens/hc-01.webp',
      'screens/hc-02.webp',
      'screens/hc-03.webp',
      'screens/hc-04.webp',
      'screens/hc-05.webp',
      'screens/hc-06.webp',
    ],
  },

  // 案例頁。head 的每一段各自不換行；截圖在 cases/v2/<dir>/
  dir: 'hc',
  head: ['老師自己更新，', '網站也不會亂'],
  lead: '中英文各 36 頁的高中網站。公告、相簿、行事曆由各處室自己更新，漏了什麼，系統會先標出來。',
  facts: [
    { value: '16 個元件', label: '自己寫的，在 Elementor 拖拉就能用' },
    { value: '雙語 72 頁', label: '換語言，停在同一頁' },
    { value: '後台可以試', label: '一鍵進入，改了只有你看得到' },
  ],
  brief: {
    problem: { title: '公告發了，常常漏東西', text: '沒放封面、連結打不開、英文版沒跟上，都要等有人反映才知道。' },
    approach: {
      title: '把規則做進元件和後台',
      text: '公告只寫一次，頁籤、截止日和相簿自動排好；漏了什麼，文章列表直接標出來。',
    },
    result: { title: '不會寫程式也能維護', text: '網站已上線，可以一鍵進後台，實際改首頁、發公告、排相簿。' },
  },
  decisions: [
    {
      image: 'd1',
      title: '看完文章，回到剛才那一頁',
      problem: '從「處室公告」點進文章，按回到列表卻跳回第一個頁籤，又要重找一次。',
      approach: '我讓網站記住你是從哪個頁籤、第幾頁點進去的',
      detail: '，按「回到列表」就回到同一個地方。',
      result: '一次看好幾則公告的家長，不用每次重選頁籤。',
    },
    {
      image: 'd2',
      title: '相簿發布後，自己排好',
      problem: '每辦一次活動，就要把照片重新排進首頁和相簿頁，很花時間。',
      approach: '我做了自動相簿元件',
      detail: '：文章分類選「校園相簿」就會出現，順序在編輯畫面直接拖。',
      result: '首頁和相簿頁同時更新，老師不用碰版面。',
    },
    {
      image: 'd3',
      title: '發布前，先看到漏了什麼',
      problem: '沒有封面、英文沒翻、連結打不開，通常是別人反映才發現。',
      approach: '我在文章列表加上「發布前檢查」',
      detail: '，每一篇缺什麼，直接寫在標題旁邊。',
      result: '進後台第一頁，就看得到有幾篇要處理。',
    },
  ],
  diagrams: {
    title: '一則公告，怎麼從發布到被家長看到',
    flows: [
      {
        title: '使用者流程',
        note: '處室編輯寫一次公告，頁籤、截止日和搜尋由系統整理；漏掉的內容，會先標在文章列表。',
        src: 'cases/arch/hc-flow.webp?v=1',
        w: 2400,
        h: 2368,
      },
      {
        title: '資訊架構',
        note: '中文 36 頁，英文站一頁對一頁。橘框是核心流程會經過的頁面，數字代表前往的順序。',
        src: 'cases/arch/hc-ia.webp?v=2',
        w: 2400,
        h: 1616,
      },
    ],
    roles: [
      {
        title: '家長與學生',
        note: '很快找到招生時程、公告和交通車。',
        src: 'cases/arch/hc-role-visitor.webp?v=2',
        w: 2400,
        h: 1774,
      },
      {
        title: '處室編輯',
        note: '自己發公告、放照片、排相簿順序，不用找工程師。',
        src: 'cases/arch/hc-role-editor.webp?v=2',
        w: 2400,
        h: 1710,
      },
      {
        title: '網站管理員',
        note: '管帳號、換外觀、改全站設定，不影響處室平常發文。',
        src: 'cases/arch/hc-role-admin.webp?v=1',
        w: 2400,
        h: 1830,
      },
    ],
  },

  // 主要畫面。detail 是點開大圖時的說明，沒寫就用 text
  shots: [
    { image: '01', title: '首頁', text: '輪播、四個常用入口和公告頁籤', who: '訪客' },
    { image: '02', title: '最新消息', text: '用頁籤切換類別，直接寫出截止日', who: '訪客' },
    { image: '03', title: '校園相簿', text: '發布後自動出現，點開可以放大', who: '訪客' },
    { image: '04', title: '行事曆', text: '考試、活動、放假分顏色，可加到手機', who: '訪客' },
    { image: '05', title: '師資陣容', text: '依部別切換，卡片寫出分機', who: '訪客' },
    { image: '06', title: '手機版', text: '頁籤可以左右滑，看得出右邊還有', who: '訪客' },
    { image: '07', title: '英文站', text: '每一頁都有對應的英文版', who: '訪客' },
    { image: '08', title: '編輯首頁', text: '左邊是自製的學校元件，拖進去就能用', who: '編輯' },
    { image: '09', title: '相簿排序', text: '拖拉或按按鈕，放開就存好', who: '編輯' },
    { image: '10', title: '自訂程式碼', text: '選放在哪裡、套用哪些頁面，不用改主題', who: '編輯' },
  ],

  // 「更多說明」裡的內容
  problems: [
    {
      title: '很多人輪流更新，版面越改越亂',
      text: '公告、照片、表單由不同處室放上去，每個人排的方式都不一樣，過一陣子就看不出是同一個網站。',
      cause: '做法：把版面規則寫進 16 個元件，編輯的人只填內容，字級、間距和手機版由元件決定。',
    },
    {
      title: '中文更新了，英文還是舊的',
      text: '中英文是兩個站，要各更新一次，常常只改了中文。',
      cause: '做法：兩邊的頁面和文章一對一相連，還沒有英文版的，文章列表會標出來。',
    },
    {
      title: '截止日藏在文章裡',
      text: '報名、選課、繳費都有期限，要點進去讀完才知道哪天截止。',
      cause: '做法：截止日是獨立欄位，首頁、列表和文章頁都會直接寫出來，過期自動消失。',
    },
  ],
  system: {
    title: '兩個網站，共用同一個外掛',
    note: '高中和會計系兩個網站共用同一個外掛，16 個元件只寫一次；顏色和版型由各自的佈景主題決定，兩個都是 OceanWP 的子主題。外觀微調放在「附加 CSS」，小段程式放在「自訂程式碼」，換人接手也找得到。\n每一頁都用 320 到 1920px 共 11 種寬度檢查過，沒有跑版、斷字或點了沒反應的按鈕；文字對比、鍵盤操作和減少動態效果也都有處理。用 Docker 一行指令，就能在自己的電腦裝好同一套。',
  },
  disclaimer:
    '我在工作中用 WordPress 和 Elementor 做過高中、學系、學程的中英文網站；這一份是沿用同樣的做法、從零重新設計和開發的作品集版。學校名稱、人物、照片與聯絡方式都是虛構的，插圖都是為這個網站重新畫的，程式沒有使用原網站的內容。以 AI 協作開發。',
}
