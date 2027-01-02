export default {
  // 介紹：首頁卡片、展示廳說明卡、案例頁開頭都讀這裡
  slug: 'zhuzhan-cms',
  kicker: '公司產品重新設計 · 作品集版已上線',
  title: '築站 ZHUZHAN CMS',
  summary:
    '讓不會寫程式的人也能自己蓋網站的管理平台。拖拉編輯頁面、說一句話請 AI 排版、文章送審、修訂版本比對與還原、多站台與權限，一個後台管五個風格完全不同的網站。',
  image: 'art/zhuzhan.webp?v=3',
  role: '後台 UI／UX、版型編輯器與元件設計、前端；作品集版前後端開發',
  period: '2026 / 11 – 12（作品集版）',
  tools: 'Figma、React、TypeScript、GrapesJS、Laravel、MySQL、Gemini API',
  links: {
    site: 'https://zhuzhan-cms.vercel.app',
    prototype:
      'https://www.figma.com/proto/K4Z5vCFjo2dcwrcIoH3reZ/?node-id=35-30929&starting-point-node-id=35%3A30929&page-id=29%3A2&scaling=scale-down-width&content-scaling=fixed&hide-ui=1',
    figma: 'https://www.figma.com/design/K4Z5vCFjo2dcwrcIoH3reZ/',
    proposal: 'proposals/zhuzhan-proposal.pdf?v=6',
  },

  // Figma 播放模式的起點 [頁面編號, 畫面編號]：依看的裝置直接開對應的版本
  figmaStart: { desktop: ['29:2', '35:30929'], tablet: ['35:110004', '35:110124'], phone: ['34:2', '34:120'] },

  // 展示廳：device 是展示方式（app＝手機展示櫃），screens 是輪播的畫面
  hall: {
    screens: [
      'screens/zhuzhan-01.webp',
      'screens/zhuzhan-02.webp',
      'screens/zhuzhan-03.webp',
      'screens/zhuzhan-04.webp',
      'screens/zhuzhan-05.webp',
      'screens/zhuzhan-06.webp',
    ],
  },

  // 案例頁。head 的每一段各自不換行；截圖在 cases/v2/<dir>/
  dir: 'zhuzhan',
  head: ['不會寫程式，', '也能放心改網站'],
  lead: '給不會寫程式的人管理網站用的後台。拖拉就能編輯頁面，也可以輸入一句話請 AI 排版；改錯了，隨時換回舊版。',
  facts: [
    { value: '5 個網站', label: '風格不同，用同一個後台管理' },
    { value: '1 句話', label: '輸入需求，AI 就排好整頁' },
    { value: '改錯能還原', label: '每次更新都保留舊版本' },
  ],
  brief: {
    problem: { title: '怕改壞，所以不敢改', text: '改之前看不到結果，也不知道會影響哪些頁面。' },
    approach: { title: '先看結果，再決定', text: '修改前可以預覽、跟舊版比對；發布前系統會先檢查一遍。' },
    result: { title: '改錯了也救得回來', text: '還原前會自動備份目前的內容，後悔了還能換回來。作品集版可以實際操作。' },
  },
  decisions: [
    {
      image: 'd1',
      title: '還原前，先看新舊差在哪',
      problem: '還原舊版時，看不到哪些內容會不見，沒人敢按。',
      approach: '我把舊版和目前內容並排顯示',
      detail: '，還原前自動備份目前的版本。',
      result: '還原後覺得不對，還能再換回來。',
    },
    {
      image: 'd2',
      title: '改外觀用選的，不用寫 CSS',
      problem: '想換主色、字型或圓角，都要寫 CSS 程式碼。',
      approach: '我改成先選風格，再調顏色、字型和按鈕',
      detail: '，右邊同步預覽結果。',
      result: '五個網站風格完全不同，用的都是這套設定。',
    },
    {
      image: 'd3',
      title: 'AI 排完，由人決定要不要留',
      problem: 'AI 可以很快排好整頁，但可能蓋掉別人寫好的內容。',
      approach: '我讓 AI 改完先列出改了哪些地方',
      detail: '；如果取代了整頁，會問你要保留還是復原。',
      result: '不滿意按一下就復原，原本的內容不會不見。',
    },
  ],
  diagrams: {
    title: '一篇文章怎麼從撰寫走到發布',
    flows: [
      {
        title: '使用者流程',
        note: '投稿者送審、一般管理者審核；通過後依作者選的方式上線。每次儲存都留下修訂版本，隨時可以比對、還原。',
        src: 'cases/arch/zhuzhan-flow.webp?v=1',
        w: 2400,
        h: 2368,
      },
      {
        title: '資訊架構',
        note: '前台 5 個站台；後台分成內容、外觀、網站與系統，共 25 個頁面。橘框是核心流程會經過的頁面，數字代表前往的順序。',
        src: 'cases/arch/zhuzhan-ia.webp?v=1',
        w: 2400,
        h: 1950,
      },
    ],
    roles: [
      {
        title: '網站訪客',
        note: '查展覽、看開館時間。五個站台各有風格，不用登入。',
        src: 'cases/arch/zhuzhan-role-visitor.webp?v=1',
        w: 2400,
        h: 2040,
      },
      {
        title: '最高管理者',
        note: '決定各站台的風格與權限，開新站台，維護帳號安全。',
        src: 'cases/arch/zhuzhan-role-super.webp?v=1',
        w: 2400,
        h: 1854,
      },
      {
        title: '一般管理者',
        note: '編輯頁面與文章、管理媒體與導覽列，審核投稿者的文章。',
        src: 'cases/arch/zhuzhan-role-editor.webp?v=1',
        w: 2400,
        h: 2098,
      },
      {
        title: '投稿者',
        note: '寫好文章送出審核，被退回時照原因修改。',
        src: 'cases/arch/zhuzhan-role-writer.webp?v=1',
        w: 2400,
        h: 1818,
      },
      {
        title: '救援帳號',
        note: '管理者都登不進去時，用來解除鎖定、重設密碼；每次登入都會留下紀錄。',
        src: 'cases/arch/zhuzhan-role-rescue.webp?v=1',
        w: 2400,
        h: 1868,
      },
    ],
  },

  // 主要畫面。detail 是點開大圖時的說明，沒寫就用 text
  shots: [
    {
      image: '01',
      title: '港町美術館',
      text: '用這個後台做出來的示範網站',
      who: '前台',
      detail:
        '示範內容是一間虛構的美術館。輪播橫幅、跑馬燈、展覽卡片、雜誌式的區塊編號，全部是在後台用元件拖出來的，不是寫死的版面。',
    },
    {
      image: '02',
      title: '儀表板',
      text: '登入先看到待審核的文章',
      who: '後台',
      detail:
        '待審核的文章排在最上面，旁邊是內容統計、最近更新和常用捷徑；「用 AI 建立頁面」放在快速新增的第一個。三種角色依權限看到不同的儀表板。',
    },
    {
      image: '03',
      title: '版型編輯器',
      text: '拖拉元件，分開調整電腦和手機版',
      who: '後台',
      detail:
        '左邊是元件、區塊版型與圖層，右邊是頁面設定、樣式和動畫。桌面、平板、手機可以分開調整；預覽會在新分頁顯示還沒儲存的內容。',
    },
    { image: '04', title: '文章送審', text: '被退回的文章會寫出原因', who: '後台' },
    {
      image: '05',
      title: '導覽列',
      text: '調整網站選單的順序和層級',
      who: '後台',
      detail:
        '直接調整選單的順序與層級。連到未發布或已刪除的頁面時，前台會先隱藏那個選項，重新發布後自動恢復；下架內容時也會提醒哪些導覽列連到它。',
    },
    {
      image: '06',
      title: '權限總覽',
      text: '每種身分能做什麼，勾選就能改',
      who: '後台',
      detail:
        '一般管理者與投稿者能做的事都可以勾選，勾「編輯」時會一併勾上需要的「查看」。直接發布和審核是兩個權限，可以分開給。',
    },
    {
      image: '07',
      title: '多站台',
      text: '點站台名稱就能換，留在原本的功能',
      who: '後台',
      detail:
        '正在看文章時換到別的網站，看到的就是那個網站的文章，不用每次從首頁重新找。清單上可以直接看網站、寫文章，也會標出哪個網站有文章等著審核。開兩個分頁可以同時管兩個網站，互不影響。登入後看網站，最上面有一條工具列，可以直接編輯正在看的那一頁。',
    },
  ],

  // 「更多說明」裡的內容
  problems: [
    {
      title: '改樣式要會寫 CSS',
      text: '想換主色、字型或按鈕圓角，原本要進全站 CSS 寫程式碼；元件的外觀設定，也要知道屬性名稱才會調。',
      cause: '外觀設定是照 CSS 屬性排的，不是照使用者想改的東西排的。',
    },
    {
      title: '改一個地方，不知道影響多大',
      text: '在元件上改了樣式，是只改這一個、這一頁，還是全站？下架一篇文章，導覽列裡連到它的選項會不會變成壞掉的連結？',
      cause: '共用的樣式、導覽列和內容之間的關聯，沒有顯示給編輯的人看。',
    },
    {
      title: '發布前沒有人幫忙檢查',
      text: '圖片沒有替代文字、標題層級跳級、按鈕還連到 #，常常要等到被反映或稽核時才發現。',
      cause: '無障礙與內容完整度的檢查，只靠編輯的人自己記得。',
    },
    {
      title: '權限不能分開設定',
      text: '想讓某位同事可以直接發布、但不能審核別人的文章，就得改程式；送審後作者又改了內容，審核的人看到的可能不是最後的版本。',
      cause: '發布、審核、管理他人內容綁在同一個角色上，送審狀態也沒有跟著內容變動。',
    },
  ],
  system: {
    title: '後台用色很少，狀態一眼看得出來',
    note: '後台不用 Bootstrap 的預設外觀：暖灰底、白色卡片、1px 細線、10px 圓角，主色只有深青藍。狀態色只用在標籤上，發布綠、草稿灰、待審核琥珀、退回紅、私密紫，一眼就看得出每篇文章走到哪一步。\n前台五個站台的風格差很多，但都是同一套元件與設定組出來的。每個網頁畫面都有對應的 Figma 設計稿（桌機、平板、手機三頁），接好原型連線，並和網站逐張比對。',
  },
  disclaimer:
    '這是作品集展示用的版本：美術館、人物與聯絡方式皆為虛構，展覽、文章與圖片都是示範資料。原系統的著作權屬於原公司，這裡僅作為能力說明。作品集版以 AI 協作開發。',
}
