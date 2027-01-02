export default {
  // 介紹：首頁卡片、展示廳說明卡、案例頁開頭都讀這裡
  slug: 'mist-market',
  kicker: '個人原創專案 · 已上線',
  title: '霧林帶',
  summary:
    '活體甲蟲與爬蟲的競標、直購網站。整個網站是一棵神木，蟲照真實大小停在樹幹上，往下爬就能逛；還有飼育和投產紀錄、採集日記，在 LINE 也能出價。',
  image: 'art/mist.webp',
  role: '企劃、UI／UX、視覺與場景動畫、前後端開發',
  period: '2026 / 12',
  tools: 'Figma、Nuxt（Vue 3）、TypeScript、WebGL、PostgreSQL、Vercel、LINE、Gemini',
  links: {
    site: 'https://mist-market.vercel.app',
    prototype:
      'https://www.figma.com/proto/GAjMKMiiTYiI0cJrCp59nC/?node-id=48-8645&starting-point-node-id=48%3A8645&page-id=24%3A18&scaling=scale-down&content-scaling=fixed&hide-ui=1',
    figma: 'https://www.figma.com/design/GAjMKMiiTYiI0cJrCp59nC/',
    proposal: 'proposals/mist-proposal.pdf?v=4',
  },

  // Figma 播放模式的起點 [頁面編號, 畫面編號]：依看的裝置直接開對應的版本
  figmaStart: { desktop: ['24:18', '48:8645'], tablet: ['24:10511', '50:7735'], phone: ['24:22130', '51:7395'] },

  // 展示廳：device 是展示方式（app＝手機展示櫃），screens 是輪播的畫面
  hall: {
    screens: [
      'screens/mist-01.webp',
      'screens/mist-02.webp',
      'screens/mist-03.webp',
      'screens/mist-04.webp',
      'screens/mist-05.webp',
      'screens/mist-06.webp',
    ],
  },

  // 案例頁。head 的每一段各自不換行；截圖在 cases/v2/<dir>/
  dir: 'mist',
  head: ['大小看得到，', '收到錢才寄出'],
  lead: '我自己企劃、設計和開發的活體甲蟲、爬蟲交易網站。整個網站是一棵神木，蟲照真實大小停在樹幹上，往下爬就能逛、競標和直購。',
  facts: [
    { value: '照真實大小', label: '哪隻大哪隻小，一看就知道' },
    { value: '先付款才寄', label: '每一步都留在同一張訂單上' },
    { value: 'LINE 出價', label: '跟網站是同一套規則' },
  ],
  brief: {
    problem: { title: '買蟲多半靠私訊', text: '照片看不出實際大小；付了錢沒收到、標到了不付款，出事也沒有紀錄。' },
    approach: {
      title: '把規則寫進網站',
      text: '出價、付款期限、寄送和檢查都在同一張訂單上；引導私下交易的字會被擋下來。',
    },
    result: {
      title: '從上架到評價都走得完',
      text: '網站已上線，買家、賣家、管理員的流程都能實際操作，目前放的是示範商品。',
    },
  },
  decisions: [
    {
      image: 'd1',
      title: '不用看數字，也知道有多大',
      problem: '買蟲最在意幾毫米，但一般商品照每張都一樣大，看不出差別。',
      approach: '我讓每隻蟲照真實比例停在樹幹上',
      detail: '，尺寸刻在樹皮裡，旁邊的紙標寫產地、累代和價格。',
      result: '往下爬就能比大小；想快點找到的人，也可以切成一般的商品清單。',
    },
    {
      image: 'd2',
      title: '付款、寄出、檢查，都在同一張訂單',
      problem: '私訊交易常常付了錢等不到蟲，或是標到了不付款。',
      approach: '我把一次買賣拆成五個步驟',
      detail: '，寫清楚現在輪到誰、期限到什麼時候。',
      result: '買家先付款、賣家才寄出；逾期會記點，有問題時管理員看得到完整紀錄。',
    },
    {
      image: 'd3',
      title: '用什麼養、養到多大，放在一起比',
      problem: '飼育心得散在社團貼文裡，每個人寫法不同，很難比較。',
      approach: '我把每筆紀錄拆成木屑、溫度、每次換瓶的重量和羽化尺寸',
      detail: '，同一種蟲用卡尺並排。',
      result: '想養大一點的人，直接看別人用什麼養到幾毫米；想繁殖的人，也看得到一窩怎麼配、收了幾隻。',
    },
  ],
  diagrams: {
    title: '一隻蟲從上架到送到買家手上',
    flows: [
      {
        title: '使用者流程',
        note: '先付款才寄出，錢直接進賣家的帳戶。結標前五分鐘有人出價會自動延長，不用怕最後一秒被搶走。',
        src: 'cases/arch/mist-flow.webp?v=2',
        w: 2400,
        h: 2386,
      },
      {
        title: '資訊架構',
        note: '前台 26 頁、會員 8 頁、管理後台 13 頁。紅框是一次買賣會經過的頁面。',
        src: 'cases/arch/mist-ia.webp?v=3',
        w: 2400,
        h: 2224,
      },
    ],
    roles: [
      {
        title: '訪客',
        note: '看有沒有喜歡的蟲、能不能信任，再決定註冊。',
        src: 'cases/arch/mist-role-visitor.webp?v=1',
        w: 2400,
        h: 2040,
      },
      {
        title: '買家',
        note: '找到想要的尺寸和產地，放心付款，拿到活的。',
        src: 'cases/arch/mist-role-buyer.webp?v=3',
        w: 2400,
        h: 1868,
      },
      {
        title: '賣家',
        note: '上架快一點，收到錢再寄，少回答重複的問題。',
        src: 'cases/arch/mist-role-seller.webp?v=2',
        w: 2400,
        h: 1868,
      },
      {
        title: '管理員',
        note: '擋掉不能賣的和詐騙，幫買賣雙方處理問題。',
        src: 'cases/arch/mist-role-admin.webp?v=2',
        w: 2400,
        h: 1868,
      },
      {
        title: '站長',
        note: '找人一起管，開放交易前把該設定的都設好。',
        src: 'cases/arch/mist-role-owner.webp?v=1',
        w: 2400,
        h: 1966,
      },
    ],
  },

  // 主要畫面。detail 是點開大圖時的說明，沒寫就用 text
  shots: [
    {
      image: '01',
      title: '撥開樹叢',
      text: '進站點一下，把枝葉撥開',
      who: '訪客',
      detail: '進站先看到一片蕨葉，點一下往兩邊撥開，走到神木前面。網路慢的時候先放一張照片，一樣可以點。',
    },
    {
      image: '02',
      title: '搜尋',
      text: '俗名、學名都找得到',
      who: '訪客',
      detail: '點放大鏡才展開輸入框，點旁邊就收起來。打俗名、學名或店名都找得到，邊打邊出結果。',
    },
    {
      image: '03',
      title: '入夜採集',
      text: '採集日記的開頭，燈會亮起來',
      who: '訪客',
      detail: '採集日記的開頭：滑進來燈會亮，蛾會飛過來。',
    },
    {
      image: '04',
      title: '採集地圖',
      text: '點縣市，看那裡採到什麼',
      who: '訪客',
      detail: '每一篇日記是地圖上的一盞燈。點縣市就看那裡的日記，地點最細只到鄉鎮市區，保護棲地。',
    },
    {
      image: '05',
      title: '商品與出價',
      text: '填最高願意出多少，系統慢慢幫你加',
      who: '買家',
      detail:
        '左邊是照片和尺寸，右邊是目前出價和倒數。只填一格「最高願意出多少」，系統先用剛好贏的價格出，有人追才往上加；送出前會再確認一次。',
    },
    {
      image: '06',
      title: '訂單進度',
      text: '五個步驟，寫清楚現在到哪裡',
      who: '買家',
      detail: '五個步驟寫清楚現在到哪裡。寄出後有單號，拿到之後有 24 小時可以檢查，有問題直接在這裡回報。',
    },
    {
      image: '07',
      title: '上架',
      text: '一頁填完，旁邊直接看到成品',
      who: '賣家',
      detail: '一頁填完，旁邊同時看到掛在樹上的樣子。照片會自動裁好、清掉拍攝地點，太暗太糊會提醒。',
    },
    {
      image: '08',
      title: '我的店',
      text: '商品、訂單和還沒回答的問題',
      who: '賣家',
      detail: '要處理的事放在最上面：等對帳的訂單、還沒回答的問題。',
    },
    {
      image: '09',
      title: '審核商品',
      text: '通過上架，或寫明原因退回',
      who: '管理員',
      detail: '新賣家的前幾件、要附文件的蟲種，都要管理員看過才上架；退回時會寫原因。',
    },
  ],

  // 「更多說明」裡的內容
  problems: [
    {
      title: '照片看不出大小',
      text: '甲蟲差幾毫米，價格就差很多。但一般商品照每張都裁成一樣大，小隻的和大隻的看起來沒有差別。',
      cause: '把活體當成一般商品陳列，沒有給人比較大小的方法。',
    },
    {
      title: '私訊交易沒有保障',
      text: '付了錢等不到蟲、標到了不付款、收到時已經受傷，雙方只剩對話截圖可以講。',
      cause: '出價、付款、寄送散在不同地方，沒有共同的規則和紀錄。',
    },
    {
      title: '活體不能隨便寄',
      text: '超商和宅配的規定都不收活體，寄丟或死亡不賠，很多新手賣家不知道。',
      cause: '寄送方式讓買賣雙方自己講，網站沒有把關。',
    },
    {
      title: '場景很重，手機會慢',
      text: '樹皮、霧氣和會爬的蟲都要即時繪圖，手機網路慢的時候，可能還沒看到畫面人就走了。',
      cause: '大圖和動畫一次全部下載，沒有依手機調整。',
    },
  ],
  system: {
    title: '場景可以華麗，買賣要清楚',
    note: '刻痕字只用在標題、蟲名和尺寸；規格、價格說明和表單一律用清楚的黑體。樹皮、木桌、夜晚森林是三種背景，但紙標、商品卡、按鈕和分頁在每一頁都長得一樣。\n手機會換成小一號的圖，首頁下載量少一半以上；商品、日記、訂單都有分頁，資料變多也不會越拉越長。每個畫面都有對應的 Figma 設計稿（桌機、平板、手機各 100 張），接好原型連線，並和網站逐頁比對。',
  },
  disclaimer:
    '這是個人原創的網站，目前的商品、價格、店家和帳號都是示範資料。蟲的照片和場景素材使用公開授權的圖片，出處列在網站頁尾。以 AI 協作開發。',
}
