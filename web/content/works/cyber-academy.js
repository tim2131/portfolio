export default {
  // 介紹：首頁卡片、展示廳說明卡、案例頁開頭都讀這裡
  slug: 'cyber-academy',
  kicker: '公部門委託案 · 作品集版已上線',
  title: '資安技能學院',
  summary:
    '給學校資訊人員的資安課程平台。看課程、報名、審核、上課、測驗與問卷，到拿到研習證明，一門課的流程都在同一個網站完成。',
  image: 'art/cyber.webp',
  role: 'UI／UX 設計、資訊架構；作品集版前後端開發',
  period: '2025 / 03 – 06（原稿）',
  tools: 'Figma、React、Node.js、MySQL',
  links: {
    site: 'https://tim-cyber-academy.vercel.app',
    prototype:
      'https://www.figma.com/proto/b7ZKlWqvSikiLM52MdWTkC/?node-id=27-2&starting-point-node-id=27%3A2&page-id=17%3A63&scaling=scale-down-width&content-scaling=fixed&hide-ui=1',
    figma: 'https://www.figma.com/design/b7ZKlWqvSikiLM52MdWTkC/',
    proposal: 'proposals/cyber-proposal.pdf?v=2',
  },

  // Figma 播放模式的起點 [頁面編號, 畫面編號]：依看的裝置直接開對應的版本
  figmaStart: { desktop: ['17:63', '27:2'], tablet: ['30:2', '30:1117'], phone: ['22:88670', '28:12945'] },

  // 展示廳：device 是展示方式（app＝手機展示櫃），screens 是輪播的畫面
  hall: {
    screens: [
      'screens/cyber-01.webp',
      'screens/cyber-02.webp',
      'screens/cyber-03.webp',
      'screens/cyber-04.webp',
      'screens/cyber-05.webp',
      'screens/cyber-06.webp',
    ],
  },

  // 案例頁。head 的每一段各自不換行；截圖在 cases/v2/<dir>/
  dir: 'cyber',
  head: ['從報名到研習證明，', '在同一個網站完成'],
  lead: '給學校資訊人員上資安課、累計研習時數的平台。以前報名、審核、上課和證明分散在信件與表單，現在都在同一個網站完成。',
  facts: [
    { value: '進度查得到', label: '待審核、正取、備取，登入就看得到' },
    { value: '不會超收', label: '正取人數超過名額，系統會擋下' },
    { value: '自動發證明', label: '完成課程就產生，不用寫信申請' },
  ],
  brief: {
    problem: { title: '報完名就沒有下文', text: '學員不知道有沒有錄取；承辦要從信箱整理名單，再一個一個回信。' },
    approach: { title: '每一筆報名都有狀態', text: '待審核、正取、備取、取消，學員和承辦看到的是同一份資料。' },
    result: { title: '報名到證明都在線上完成', text: '時數自動累計，證明自己下載。作品集版可以實際操作。' },
  },
  decisions: [
    {
      image: 'd1',
      title: '名額由系統算，不靠承辦記',
      problem: '正取、備取由承辦自己算，熱門課程常常超收。',
      approach: '我把名額規則寫進審核畫面',
      detail: '：批次通過時直接檢查，超過名額就不能送出。',
      result: '有人取消時，第一位備取會自動遞補為正取。',
    },
    {
      image: 'd2',
      title: '上完課，證明自動產生',
      problem: '學員要自己記時數，需要證明時再寫信請承辦開立。',
      approach: '我把證明接在完課條件後面',
      detail: '：看完章節、測驗及格、填完問卷，就自動核發。',
      result: '證明有編號和時數，可以列印或存成 PDF。',
    },
    {
      image: 'd3',
      title: '用學員在意的條件找課',
      problem: '原稿只能用四種訓練分類切換，要點進去才知道適不適合。',
      approach: '我加上「上課方式」「難度」「報名狀態」三個篩選',
      detail: '，卡片直接寫出已報名人數和名額。',
      result: '在列表頁就能決定要報哪一門。',
    },
  ],
  diagrams: {
    title: '一門課從報名到拿到證明，誰要做什麼',
    flows: [
      {
        title: '使用者流程',
        note: '學員報名後由管理者審核名額；完成章節、測驗與問卷，系統自動核發研習證明，時數計入學習歷程。',
        src: 'cases/arch/cyber-flow.webp?v=1',
        w: 2400,
        h: 2176,
      },
      {
        title: '資訊架構',
        note: '前台、帳號、學員專區、管理後台四區，共 40 多個頁面；紅框是核心流程會經過的頁面，數字代表前往的順序。',
        src: 'cases/arch/cyber-ia.webp?v=1',
        w: 2400,
        h: 2392,
      },
    ],
    roles: [
      {
        title: '訪客',
        note: '了解學院與開課內容，決定要不要註冊報名。',
        src: 'cases/arch/cyber-role-visitor.webp?v=1',
        w: 2400,
        h: 1854,
      },
      {
        title: '學員',
        note: '報名需要的課程、完成上課，拿到研習證明。',
        src: 'cases/arch/cyber-role-student.webp?v=1',
        w: 2400,
        h: 1812,
      },
      {
        title: '管理者',
        note: '開課、審核報名名額，維護消息與常見問題，回覆聯絡訊息。',
        src: 'cases/arch/cyber-role-admin.webp?v=1',
        w: 2400,
        h: 2020,
      },
    ],
  },

  // 主要畫面。detail 是點開大圖時的說明，沒寫就用 text
  shots: [
    {
      image: '01',
      title: '首頁',
      text: '主打課程和最新消息',
      who: '訪客',
      detail:
        '延續原稿的版面語言：雙層頁首、主視覺輪播、珊瑚紅表頭的消息列表；統計與瀏覽人次都是資料庫算出來的即時數字。',
    },
    {
      image: '02',
      title: '課程介紹',
      text: '課程內容、師資和注意事項',
      who: '訪客',
      detail: '課程簡介、章節、師資、注意事項用分頁切換，右側固定顯示報名資訊和「立即報名」。',
    },
    { image: '03', title: '報名確認', text: '填寫報名動機，確認注意事項', who: '學員' },
    {
      image: '04',
      title: '線上上課',
      text: '看完全部章節，才能參加測驗',
      who: '學員',
      detail: '右側列出章節與完成狀態；看完章節才開放測驗，80 分及格、未達可以重考，最後填課後問卷。',
    },
    {
      image: '05',
      title: '學習歷程',
      text: '近一年的時數和修過的課',
      who: '學員',
      detail: '近一年的研習時數、完成的課程和各分類時數都在這一頁，需要證明時直接從這裡下載。',
    },
    {
      image: '06',
      title: '營運總覽',
      text: '待審核的報名和待回覆的訊息',
      who: '管理者',
      detail: '待審核報名、近 14 天報名趨勢、即將開課的名額，每一項點下去就是處理的頁面。',
    },
  ],

  // 「更多說明」裡的內容
  problems: [
    {
      title: '報名之後就斷線',
      text: '學員送出報名後，不知道自己有沒有錄取；承辦則要從信箱或表單匯出名單，再一個個回覆。',
      cause: '報名只是一張表單，沒有待審核、正取、備取、取消這些狀態。',
    },
    {
      title: '名額靠人工計算',
      text: '熱門課程常常超額，正取、備取要承辦自己算；有人取消時，也要手動通知下一位。',
      cause: '名額規則沒有寫進系統，只存在承辦的經驗裡。',
    },
    {
      title: '研習時數各自記',
      text: '學員每年要累積研習時數，卻得自己整理上過哪些課；需要證明時，還要寫信請承辦開。',
      cause: '上課紀錄沒有累積成學習歷程，證明也沒有跟完課條件連起來。',
    },
    {
      title: '只能照分類找課',
      text: '原稿的課程列表依四種訓練分類切換，但學員實際選課時，還會看是線上或實體、難度和時間。',
      cause: '篩選是照課程分類訂的，不是照學員選課時考慮的條件。',
    },
  ],
  system: {
    title: '保留原稿的配色和版面',
    note: '配色維持原稿：深灰藍頁首、米色底，珊瑚紅只用在表頭和主要按鈕，系統的步驟提示用青藍色。雙層頁首、主視覺輪播、子頁白色卡片和頁尾版權列都保留下來，再把學員專區與管理後台做成可以實際操作的網站。\n每個網頁畫面都有對應的 Figma 設計稿（桌機、平板、手機三頁），也接好原型連線；表格在平板與窄桌機改成卡片排列，操作欄不會被裁切。',
  },
  disclaimer:
    '這是作品集展示用的版本：單位、人物與聯絡方式皆為虛構，課程與學員資料都是示範資料。原稿著作權屬於委託方，這裡僅作為能力說明。作品集版以 AI 協作開發。',
}
