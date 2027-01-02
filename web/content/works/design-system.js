export default {
  // 介紹：首頁卡片、展示廳說明卡、案例頁開頭都讀這裡
  slug: 'design-system',
  kicker: '設計系統 · 文件網站已上線',
  title: '教育機構系統設計規範 EDS',
  summary:
    '學校與公部門的系統長得都很像：學生送申請、老師審核、承辦人核准。我把這幾年反覆出現的做法整理成設計規範、React 元件庫和 Figma 元件檔，附一個可以切換三種身分試用的請假審核流程。',
  image: 'art/eds.webp',
  role: '設計系統規劃、UI 設計、文件撰寫、前端開發',
  period: '2026 / 12',
  tools: 'Figma（變數、元件變體）、React 18、TypeScript、Vite、CSS 變數',
  links: {
    site: 'https://tim2131.github.io/portfolio/design-system/',
    prototype:
      'https://www.figma.com/proto/s5AxDi1WRVVJbPdfWGSEA5/?node-id=36-299&starting-point-node-id=36%3A299&page-id=36%3A76&scaling=scale-down-width&content-scaling=fixed&hide-ui=1',
    figma: 'https://www.figma.com/design/s5AxDi1WRVVJbPdfWGSEA5/',
  },

  // Figma 播放模式的起點 [頁面編號, 畫面編號]：依看的裝置直接開對應的版本
  figmaStart: { desktop: ['36:76', '36:299'], tablet: ['23:2', '28:368'], phone: ['36:28375', '36:28685'] },

  // 展示廳：device 是展示方式（app＝手機展示櫃），screens 是輪播的畫面
  hall: {
    screens: [
      'screens/eds-01.webp',
      'screens/eds-02.webp',
      'screens/eds-03.webp',
      'screens/eds-04.webp',
      'screens/eds-05.webp',
      'screens/eds-06.webp',
    ],
  },

  // 案例頁。head 的每一段各自不換行；截圖在 cases/v2/<dir>/
  dir: 'eds',
  head: ['新系統，', '不用從零開始設計'],
  lead: '我把做過的學校系統裡重複出現的設計，整理成一套規範、Figma 元件和 React 元件。新專案要做申請、審核、表格時，可以直接拿來用。',
  facts: [
    { value: '15 個元件', label: 'React 寫好，可以直接使用' },
    { value: '3 套校色', label: '換學校時，一鍵換掉主色' },
    { value: '符合無障礙', label: '文字對比清楚，達到 AA 標準' },
  ],
  brief: {
    problem: {
      title: '每個專案都重新決定一次',
      text: '狀態叫什麼、錯誤怎麼寫、表格在手機上怎麼排，每套系統都不一樣。',
    },
    approach: {
      title: '整理成規範和共用元件',
      text: 'Figma 和程式用同一組顏色、字級名稱，設計師和工程師講的是同一個東西。',
    },
    result: { title: '新專案直接套用', text: '規範網站已上線，並附一套可以實際操作的請假審核。' },
  },
  decisions: [
    {
      image: 'd1',
      title: '狀態直接寫出現在輪到誰',
      problem: '只寫「處理中」「審核中」，學生不知道卡在誰那裡。',
      approach: '我把狀態改成「待導師審核」這種寫法',
      detail: '，同時用文字、顏色和圓點標示。',
      result: '學生一看就知道輪到誰；黑白列印或色弱的人也分得出來。',
    },
    {
      image: 'd2',
      title: '表格在手機上變成卡片',
      problem: '表格縮到手機寬度，欄位擠成一字一行，按鈕也被切掉。',
      approach: '我讓表格在螢幕小於 720px 時自動變成卡片',
      detail: '，每一項都標出欄位名稱。',
      result: '承辦用電腦處理幾十筆，學生用手機看自己那一筆。',
    },
    {
      image: 'd3',
      title: '換學校顏色，不會改壞別的地方',
      problem: '每接一間學校就手動改一輪顏色，連狀態色和文字對比一起改壞。',
      approach: '我把學校主色獨立成一組設定',
      detail: '，更換時不會動到狀態顏色。',
      result: '三套學校主題切換後，文字都還是清楚。',
    },
  ],
  diagrams: {
    title: '一張假單怎麼從申請走到核准',
    flows: [
      {
        title: '使用者流程',
        note: '學生申請 → 導師審核 → 系辦核准；每一步下方標出用到的元件。退回會帶著原因回到學生那一關。',
        src: 'cases/arch/eds-flow.webp?v=1',
        w: 2400,
        h: 2176,
      },
      {
        title: '資訊架構',
        note: '文件網站 30 頁，其中 15 個元件頁。黃框是線上試用會用到的核心元件，數字代表模式的閱讀順序。',
        src: 'cases/arch/eds-ia.webp?v=1',
        w: 2400,
        h: 2398,
      },
    ],
    roles: [
      {
        title: '設計師與工程師',
        note: '在文件網站找到元件怎麼用，複製就能貼。',
        src: 'cases/arch/eds-role-maker.webp?v=1',
        w: 2400,
        h: 1928,
      },
      {
        title: '學生',
        note: '用手機送出請假，看申請進度，被退回時照原因補件。',
        src: 'cases/arch/eds-role-student.webp?v=1',
        w: 2400,
        h: 1770,
      },
      {
        title: '導師',
        note: '一次處理全班的申請：篩選、批次核准，退回一定寫原因。',
        src: 'cases/arch/eds-role-tutor.webp?v=1',
        w: 2400,
        h: 1812,
      },
      {
        title: '系辦',
        note: '處理導師核准後的申請，看導師的審核紀錄，完成最後核准。',
        src: 'cases/arch/eds-role-office.webp?v=1',
        w: 2400,
        h: 1754,
      },
    ],
  },

  // 主要畫面。detail 是點開大圖時的說明，沒寫就用 text
  shots: [
    { image: '01', title: '規範總覽', text: '用一張假單示範整套規範', who: '文件' },
    { image: '02', title: '設計原則', text: '五個常見問題，各自怎麼處理', who: '文件' },
    {
      image: '03',
      title: '搜尋',
      text: '輸入關鍵字直接找到元件',
      who: '文件',
      detail:
        '按 ⌘K 或 Ctrl+K 搜尋元件、規範與模式，上下鍵選擇、Enter 前往；長的頁面右側有本頁內容，捲動時標出目前段落。',
    },
    {
      image: '04',
      title: '導師審核',
      text: '導師看到自己要審核的假單',
      who: '線上試用',
      detail:
        '數字卡先說有幾筆要處理；清單用頁籤分開「待我審核」和「已處理」，右邊是審核詳情。退回一定要寫原因，核准後自動交給系辦。',
    },
    { image: '05', title: '學生端', text: '學生看到假單走到哪一關', who: '線上試用' },
    { image: '06', title: '系辦核准', text: '系辦一次核准多筆假單', who: '線上試用' },
  ],

  // 「更多說明」裡的內容
  problems: [
    {
      title: '「我的申請現在在誰那裡？」',
      text: '多關審核的系統最常被問的問題。各系統的狀態名稱都不一樣（處理中、審核中、待辦），學生看不出下一步是誰、還要等多久。',
      cause: '狀態只描述系統內部的階段，沒有寫出下一個動作的人。',
    },
    {
      title: '只靠顏色分辨狀態',
      text: '紅綠標籤在色弱、黑白列印和陽光下的手機上都會失效；公部門網站的無障礙檢測也常在這裡被退件。',
      cause: '設計時只看螢幕上的彩色版本，沒有把顏色當成輔助線索。',
    },
    {
      title: '錯誤訊息只說「錯誤」',
      text: '必填、格式、檔案大小要送出後才知道；錯誤訊息寫「格式錯誤」卻不說怎麼改，學生只好一直重送。',
      cause: '驗證規則寫在程式裡，沒有變成畫面上的說明文字。',
    },
    {
      title: '表格到了手機就不能用',
      text: '承辦人用桌機一次處理幾十筆，學生用手機看自己的一筆。同一張表格縮到手機寬度，欄位被擠成一字一行，操作按鈕被裁掉。',
      cause: '只為桌機設計表格，手機版交給瀏覽器自動縮小。',
    },
    {
      title: '換一次校色，就改壞一次',
      text: '21 所大專院校各有校色。每接一個新案子就有人手動改一輪顏色，連狀態色、對比和按鈕的停用狀態一起改壞。',
      cause: '主色沒有和其他顏色分開管理，也沒有和程式共用同一份數值。',
    },
  ],
  system: {
    title: 'Figma 和程式用同一組名稱',
    note: '色彩、字級、間距、圓角與陰影都定義成同名的設計變數：Figma 的 primary/600 就是程式的 --eds-primary-600。主色是一組變數，切換學校主題時只換這一組，狀態色和元件行為都不變。\n元件照 WAI-ARIA 的鍵盤與螢幕閱讀器規範做：頁籤可以用左右鍵切換、對話框會鎖住焦點並能用 Esc 關閉、表格排序會念出目前的方向。文件網站參考 GOV.UK、Carbon、Atlassian、Primer、Polaris 的結構，並在「參考的設計系統」一頁寫出每一套參考了什麼、為什麼不完全照抄。',
  },
  disclaimer: '內容整理自作品集裡公開的系統與工作經驗，已去識別化；畫面中的人名與資料皆為虛構。以 AI 協作開發。',
}
