export default {
  // 介紹：首頁卡片、展示廳說明卡、案例頁開頭都讀這裡
  slug: 'english-test-app',
  kicker: '委託專案 · 已上線',
  title: '英語檢定練習平台',
  summary:
    '給準備英語檢定的人用的線上題本。想測實力就做完整的一百題，沒時間就用手機練十分鐘；手機、平板、電腦都有各自的版面。',
  image: 'art/english.webp',
  role: 'UI／UX 設計、前端畫面製作、API 串接',
  period: '2025 / 12 – 2026 / 02',
  tools: 'Figma、HTML／CSS／JS、REST API',
  links: {
    site: 'https://tim-english-workbook.vercel.app',
    prototype:
      'https://www.figma.com/proto/Amvia7EWKjZewLKdmHzwyi/?node-id=2054-1015&starting-point-node-id=2054%3A1015&page-id=2054%3A1013&scaling=scale-down-width&content-scaling=fixed&hide-ui=1',
    figma: 'https://www.figma.com/design/Amvia7EWKjZewLKdmHzwyi/',
    proposal: 'proposals/english-proposal.pdf?v=2',
  },

  // Figma 播放模式的起點 [頁面編號, 畫面編號]：依看的裝置直接開對應的版本
  figmaStart: {
    desktop: ['2054:1013', '2054:1015'],
    tablet: ['2057:2', '2057:4'],
    phone: ['2054:68339', '2054:68341'],
  },

  // 展示廳：device 是展示方式（app＝手機展示櫃），screens 是輪播的畫面
  hall: {
    device: 'app',
    screens: [
      'screens/english-01.webp',
      'screens/english-02.webp',
      'screens/english-03.webp',
      'screens/english-04.webp',
      'screens/english-05.webp',
      'screens/english-06.webp',
    ],
  },

  // 案例頁。head 的每一段各自不換行；截圖在 cases/v2/<dir>/
  dir: 'english',
  head: ['完整考一次，', '或每天練十分鐘'],
  lead: '給準備英語檢定的人用的線上題本。一百題的模擬測驗要坐下來做，但多數人平常只有通勤時間，所以我把「測驗」和「練習」做成兩種模式。',
  facts: [
    { value: '100 題', label: '完整模擬測驗，限時 75 分鐘' },
    { value: '10 分鐘', label: '通勤時就能練完一回' },
    { value: '找出弱點', label: '統計最常錯的題型，按一下就能練' },
  ],
  brief: {
    problem: { title: '測驗和練習混在一起', text: '測驗要專心做完，練習要隨時能停；用同一套規則，兩邊都不好用。' },
    approach: { title: '分成兩種模式', text: '測驗計時、最後才看成績；練習每題選完，馬上看解答。' },
    result: { title: '做完知道接下來練什麼', text: '系統列出最弱的題型，按一下就開始練。網站已上線。' },
  },
  decisions: [
    {
      image: 'd1',
      title: '測驗和練習，做成兩種模式',
      problem: '只用一個開關切換的話，很容易把測驗當成練習做，分數就不準。',
      approach: '我把兩種模式分開，開始前先說明規則',
      detail: '：測驗計時、交卷才看成績；練習選完馬上看解答。',
      result: '測驗分數比較準，練習也不用等到交卷。',
    },
    {
      image: 'd2',
      title: '一百題往下捲，也不會看錯題',
      problem: '題目之間只用細線隔開，捲到一半分不清選項是哪一題的。',
      approach: '我把題目放進深藍色區塊',
      detail: '，選項用方框，像在紙本答案卡上劃記。',
      result: '捲得再快，每一題從哪裡開始都很清楚。',
    },
    {
      image: 'd3',
      title: '成績頁直接帶你練弱點',
      problem: '做完只看到一個分數，不知道怎麼進步。',
      approach: '我在成績後面列出答對率最低的題型',
      detail: '，按一下就開始練。',
      result: '每次做完，都知道下一步要練什麼。',
    },
  ],
  diagrams: {
    title: '考生、補習班、管理者怎麼一起使用',
    flows: [
      {
        title: '使用者流程',
        note: '管理者產生代碼、補習班發給學生；考生的作答變成成績與回饋，再回到補習班安排講解、管理者修正題目。',
        src: 'cases/arch/english-flow.webp?v=4',
        w: 2400,
        h: 2720,
      },
      {
        title: '資訊架構',
        note: '考生的帳號加四個分頁共 37 個畫面，管理者 14 個、補習班 5 個；橘色框是主要流程會經過的頁面。',
        src: 'cases/arch/english-ia.webp?v=4',
        w: 2400,
        h: 2236,
      },
    ],
    roles: [
      {
        title: '訪客',
        note: '先看看有哪些題本，再決定要不要註冊。',
        src: 'cases/arch/english-role-guest.webp?v=4',
        w: 2400,
        h: 1738,
      },
      {
        title: '會員',
        note: '買或兌換題本，用模擬測驗檢驗實力，平常用練習補強弱點。',
        src: 'cases/arch/english-role-member.webp?v=4',
        w: 2400,
        h: 2058,
      },
      {
        title: '管理者',
        note: '掌握營收與代碼兌換，處理退款、題庫修正與考生回饋。',
        src: 'cases/arch/english-role-admin.webp?v=4',
        w: 2400,
        h: 1776,
      },
      {
        title: '補習班',
        note: '把兌換代碼發給學生，追蹤學生有沒有練習、哪裡最弱。',
        src: 'cases/arch/english-role-partner.webp?v=4',
        w: 2400,
        h: 1738,
      },
    ],
  },

  // 主要畫面。detail 是點開大圖時的說明，沒寫就用 text
  shots: [
    {
      image: '01',
      title: '首頁',
      text: '打開就看到可以買的題本',
      who: '考生',
      detail: '購買入口放在主視覺正下方，因為回訪的使用者多半是要買下一回。',
    },
    { image: '02', title: '題本介紹', text: '題數、時間、價格和購買須知', who: '考生' },
    {
      image: '03',
      title: '查看解答',
      text: '自己的答案和正確答案放在一起',
      who: '考生',
      detail:
        '你選的答案和正解直接並排標示，下面接著中文解析和題型；錄音可以重複播放，還能只看答錯或有標記的題目，方便弄懂錯在哪裡。',
    },
    {
      image: '04',
      title: '會員中心',
      text: '常用功能都放在同一頁',
      who: '考生',
      detail:
        '常用功能攤開成兩排功能磚，取代原本三層的選單。兌換代碼跟購買紀錄放在同一頁，因為從補習班來的使用者，是拿代碼進來的。',
    },
    {
      image: '05',
      title: '營運總覽',
      text: '每月營收和待處理的事',
      who: '管理者',
      detail:
        '作品集版補上的身分。打開就看到近 30 天營收、代碼兌換率，以及待回覆的回饋、付款失敗、快到期的代碼；每一則提醒點下去就是處理的頁面。',
    },
    { image: '06', title: '訂單管理', text: '用狀態、期間、付款方式找訂單', who: '管理者' },
    { image: '07', title: '題庫管理', text: '從答對率找出該修正的題目', who: '管理者' },
    { image: '08', title: '班級總覽', text: '全班最弱的題型和代碼使用狀況', who: '補習班' },
    {
      image: '09',
      title: '學生成績',
      text: '每位學生的分數和最近練習時間',
      who: '補習班',
      detail:
        '補習班只看得到用自己單位代碼的學生。分數依 700、500 分上色，可以照程度篩選、照分數排序，很快找到需要加強的學生。',
    },
  ],

  // 「更多說明」裡的內容
  problems: [
    {
      title: '測驗和練習需要不同的規則',
      text: 'App 裡有兩種作答：一種是檢驗實力的模擬測驗，一種是平常累積的分項練習。兩者的規則要不一樣，但又不能讓使用者搞混。',
      cause: '如果只用同一個畫面加一個切換開關，使用者很容易把模擬測驗當成練習在做，分數就不準了。',
    },
    {
      title: '題目很長，不知道自己做到哪',
      text: '一回模擬測驗有一百題，在六吋的手機上要捲很久。下一題從哪開始、目前做到哪、哪些題跳過了，都要隨時看得到，又不能佔太多版面。',
      cause: '如果題目之間只用細線隔開，捲到一半很容易搞不清楚「這四個選項是哪一題的」。',
    },
    {
      title: '做完一本，沒有理由再買下一本',
      text: '題本是一本一本買的，不是訂閱。做完一本如果只看到一個分數，使用者沒有理由再買下一本。',
      cause: '成績頁被當成流程的最後一頁，只給一個分數，沒有告訴使用者接下來該練什麼。',
    },
    {
      title: '拿代碼的學生找不到兌換的地方',
      text: '很多使用者是拿補習班或學校給的代碼來用，不是自己刷卡買。兌換功能如果藏在會員中心的第三層，等於把這群人擋在門外。',
      cause: '功能放在第幾層，是照功能分類決定的，沒有考慮使用者是從哪裡進來的。',
    },
  ],
  system: {
    title: '藍色只用在固定的地方',
    note: '定稿後，我把藍色整理成一套使用規則：最深的藍只用在頁首、底部導覽和題幹區塊，用來標示系統的提示；使用者自己的內容，則一律放在白底卡片上。\n橘色只當點綴，用在頁面標題、底部導覽目前所在的分頁，以及「查看題本」「加入購物車」這類次要按鈕，主要動作一律用藍色。',
  },
  disclaimer:
    '這是作品集展示用的版本：客戶識別、第三方商標和題目內容都已換成範例資料，主視覺也改用版面設計取代原本的照片。著作權屬於委託方，這裡僅作為能力說明。作品集版以 AI 協作開發。',
}
