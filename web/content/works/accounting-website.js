export default {
  // 介紹：首頁卡片、展示廳說明卡、案例頁開頭都讀這裡
  slug: 'accounting-website',
  kicker: 'WordPress 多站台 · 已上線，後台可以試用',
  title: '澄遠會計系 WordPress 網站',
  summary:
    '中英文各 26 頁的大學系網站。首頁第一區依身分分成四個招生入口；手機頁籤看得出右邊還有，換語言會停在同一頁。後台可以一鍵進入試改。',
  image: 'art/cy.webp',
  role: '資訊架構、UI 設計、WordPress 佈景主題與 Elementor 元件開發',
  period: '2026 / 12',
  tools: 'Figma、WordPress 多站台、OceanWP 子主題、Elementor、PHP、JavaScript、Docker、Vercel',
  links: {
    site: 'https://chengyuan-accounting.vercel.app',
    admin: 'https://chengyuan-accounting.vercel.app/demo',
    prototype:
      'https://www.figma.com/proto/HPqXJ5ZKFm1sQ1G1YgjYHl/?node-id=1-851&starting-point-node-id=1%3A851&page-id=1%3A2&scaling=scale-down-width&content-scaling=fixed&hide-ui=1',
    figma: 'https://www.figma.com/design/HPqXJ5ZKFm1sQ1G1YgjYHl/',
  },

  // Figma 播放模式的起點 [頁面編號, 畫面編號]：依看的裝置直接開對應的版本
  figmaStart: { desktop: ['1:2', '1:851'], tablet: ['2:70146', '2:71156'], phone: ['4:152870', '4:153828'] },

  // 展示廳：device 是展示方式（app＝手機展示櫃），screens 是輪播的畫面
  hall: {
    screens: [
      'screens/cy-01.webp',
      'screens/cy-02.webp',
      'screens/cy-03.webp',
      'screens/cy-04.webp',
      'screens/cy-05.webp',
      'screens/cy-06.webp',
    ],
  },

  // 案例頁。head 的每一段各自不換行；截圖在 cases/v2/<dir>/
  dir: 'cy',
  head: ['四種學生，', '各有各的入口'],
  lead: '中英文各 26 頁的大學系網站。高中生、考研究所的人、在職生和在校生想看的不一樣，首頁第一區就先分開。',
  facts: [
    { value: '4 個入口', label: '大學部、碩士班、在職專班、高中生' },
    { value: '雙語 52 頁', label: '換語言，停在同一頁' },
    { value: '後台可以試', label: '一鍵進入，改了只有你看得到' },
  ],
  brief: {
    problem: { title: '招生資訊混在公告裡', text: '高中生和在職生看的是同一排公告，要自己找哪一則跟自己有關。' },
    approach: { title: '先分身分，再給資訊', text: '每種身分有自己的招生頁：時程排成一列，條件先收起來，需要再展開。' },
    result: {
      title: '中英文不會只更新一邊',
      text: '哪些公告還沒有英文版，後台會標出來。網站已上線，後台可以實際操作。',
    },
  },
  decisions: [
    {
      image: 'd1',
      title: '首頁第一區，先分身分',
      problem: '招生、課程、公告排在同一層，每個人都要從頭看到尾。',
      approach: '我把大學部、碩士班、在職專班、高中生排成四張入口',
      detail: '，放在輪播正下方。',
      result: '想報考的人點一下，就看到自己那一種的時程和條件。',
    },
    {
      image: 'd2',
      title: '手機上，看得出右邊還有',
      problem: '頁籤比手機寬，後面的會被切掉，很多人不知道可以滑。',
      approach: '我在頁籤下面加一條會跟著動的線',
      detail: '，線走到哪裡，就代表看到哪裡。',
      result: '不用猜，也不會漏看後面的類別。',
    },
    {
      image: 'd3',
      title: '換語言，停在同一頁',
      problem: '很多雙語網站按 English 就跳回首頁，要重新找一次。',
      approach: '我把中文和英文頁面一對一連好',
      detail: '，按下去直接換成同一頁的另一個語言。',
      result: '國際學生收到中文連結，也能馬上切到英文。',
    },
  ],
  diagrams: {
    title: '一本相簿，怎麼從系辦走到首頁',
    flows: [
      {
        title: '使用者流程',
        note: '秘書上傳一次照片，相簿牆自動更新；順序可以直接拖，英文站首頁會一起換。',
        src: 'cases/arch/cy-flow.webp?v=1',
        w: 2400,
        h: 2176,
      },
      {
        title: '資訊架構',
        note: '中文 26 頁，英文站一頁對一頁。橘框是核心流程會經過的頁面，數字代表前往的順序。',
        src: 'cases/arch/cy-ia.webp?v=1',
        w: 2400,
        h: 1540,
      },
    ],
    roles: [
      {
        title: '考生與學生',
        note: '找到自己那一種身分的招生資訊、公告和課程。',
        src: 'cases/arch/cy-role-visitor.webp?v=1',
        w: 2400,
        h: 1732,
      },
      {
        title: '系辦秘書',
        note: '公告不漏英文版，活動照片不用再請人排版。',
        src: 'cases/arch/cy-role-editor.webp?v=1',
        w: 2400,
        h: 1684,
      },
      {
        title: '網站管理員',
        note: '管帳號、換外觀、改全站設定，不影響秘書平常發文。',
        src: 'cases/arch/cy-role-admin.webp?v=1',
        w: 2400,
        h: 1830,
      },
    ],
  },

  // 主要畫面。detail 是點開大圖時的說明，沒寫就用 text
  shots: [
    { image: '01', title: '首頁', text: '輪播下面就是四種身分的招生入口', who: '訪客' },
    { image: '02', title: '最新消息', text: '六種公告用頁籤分開', who: '訪客' },
    { image: '03', title: '碩士班招生', text: '報名到放榜排成一列，條件依身分展開', who: '訪客' },
    { image: '04', title: '課程大綱查詢', text: '展開一門課，看每週進度和成績比例', who: '訪客' },
    { image: '05', title: '師資陣容', text: '專任、兼任、行政同仁分開看', who: '訪客' },
    { image: '06', title: '相片集錦', text: '十四本相簿，新的自動排進來', who: '訪客' },
    { image: '07', title: '手機版', text: '選單、頁籤和表格都重新排過', who: '訪客' },
    { image: '08', title: '英文站', text: '英文版有自己的主色和首頁相簿', who: '訪客' },
    { image: '09', title: '編輯首頁', text: '和高中網站用同一組自製元件', who: '編輯' },
    { image: '10', title: '收件匣', text: '網站表單的來信，存在自己的後台', who: '編輯' },
  ],

  // 「更多說明」裡的內容
  problems: [
    {
      title: '報考條件一次攤開，找不到自己那一種',
      text: '一般生、在職生、先修生、非本科系的規定排在同一頁，要一段一段比對。',
      cause: '做法：每種身分一個標題，內容先收起來，只展開自己那一種。',
    },
    {
      title: '時程寫在公告裡，很容易漏看',
      text: '報名、面試、放榜的日期分散在好幾則公告，錯過一個就要等明年。',
      cause: '做法：四個日期排成一列放在招生頁最上面，行事曆可以直接加到手機。',
    },
    {
      title: '活動照片越來越多，首頁沒人整理',
      text: '辦完活動要另外請人排相簿，久了首頁還是去年的照片。',
      cause: '做法：發布文章就會出現在相簿牆，重要的活動可以拖到最前面。',
    },
  ],
  system: {
    title: '和高中網站共用外掛，外觀完全不同',
    note: '會計系和高中網站用同一個自製外掛，元件只維護一份；這個站的圓角、頁籤和插圖風格寫在自己的 OceanWP 子主題裡。中文站是藍色，英文站主色換成橘色，一看就知道現在是哪個語言。\n每一頁都用 320 到 1920px 共 11 種寬度檢查過，沒有跑版、斷字或點了沒反應的按鈕；文字對比、鍵盤操作和減少動態效果也都有處理。用 Docker 一行指令，就能在自己的電腦裝好同一套。',
  },
  disclaimer:
    '我在工作中用 WordPress 和 Elementor 做過高中、學系、學程的中英文網站；這一份是沿用同樣的做法、從零重新設計和開發的作品集版。學校名稱、人物、照片與聯絡方式都是虛構的，插圖都是為這個網站重新畫的，程式沒有使用原網站的內容。以 AI 協作開發。',
}
