export default {
  // 介紹：首頁卡片、展示廳說明卡、案例頁開頭都讀這裡
  slug: 'camp5-remake',
  kicker: '環保露營平台 · 已上線',
  title: '森活營家',
  summary:
    '一個環保露營的訂位網站。訂營位、退房時交回收物、再用點數換用品，整個流程都做完了，現在就能上去試用。LOGO 和標準字也是我設計的。',
  image: 'art/camp5.webp',
  role: '企劃、LOGO 與標準字設計、UI 設計、前後端開發、測試與部署',
  period: '2026 / 11 – 12',
  tools: 'Illustrator、Figma、React、Node.js、TiDB、Docker',
  links: {
    site: 'https://camp5-remake.vercel.app',
    prototype:
      'https://www.figma.com/proto/Vp2raqP3PZ8rLSw6Tybw5T/?node-id=217-11&starting-point-node-id=217%3A11&page-id=13%3A2&scaling=scale-down-width&content-scaling=fixed&hide-ui=1',
    figma: 'https://www.figma.com/design/Vp2raqP3PZ8rLSw6Tybw5T/',
    proposal: 'proposals/camp5-proposal.pdf?v=3',
  },

  // Figma 播放模式的起點 [頁面編號, 畫面編號]：依看的裝置直接開對應的版本
  figmaStart: { desktop: ['13:2', '217:11'], tablet: ['191:9157', '217:74748'], phone: ['13:1053', '217:93148'] },

  // 展示廳：device 是展示方式（app＝手機展示櫃），screens 是輪播的畫面
  hall: {
    screens: [
      'screens/camp5-01.webp',
      'screens/camp5-02.webp',
      'screens/camp5-03.webp',
      'screens/camp5-04.webp',
      'screens/camp5-05.webp',
      'screens/camp5-06.webp',
    ],
  },

  // 案例頁。head 的每一段各自不換行；截圖在 cases/v2/<dir>/
  dir: 'camp5',
  head: ['做回收換點數，', '點數換露營用品'],
  lead: '環保露營的訂位網站。會員訂營位、退房時交回收物，拿到的點數可以換用品。原本是做到一半的團體專題，我一個人重新設計並把它做完；LOGO 和標準字也全部由我個人設計。',
  facts: [
    { value: '3 種身分', label: '會員、營主、平台管理者' },
    { value: '不會超訂', label: '送出前，再檢查一次剩餘營位' },
    { value: '點數查得到', label: '哪天拿到、用在哪裡，都有紀錄' },
  ],
  brief: {
    problem: { title: '做到一半，流程接不起來', text: '會員訂好營位，營主看不到；回收物登記了，卻拿不到點數。' },
    approach: {
      title: '照一趟露營的順序重做',
      text: '訂位、入住、退房、回收到換點數，會員和營主都在同一筆訂單上處理。',
    },
    result: { title: '從訂位到換用品都走得完', text: '網站已上線，用示範帳號就能實際操作。' },
  },

  // LOGO 與標準字
  brand: {
    title: 'LOGO 和標準字，全部由我一個人設計',
    lead: '2022 年做團體專題時，標誌和「森活營家」四個字的標準字都是我個人的設計，用 Illustrator 一筆一筆畫成向量。重製版的網站、Figma 和企劃書，用的都是同一份原稿。',
    bg: '#696842',
    sign: '標誌與標準字設計：蔡岳樺　2022　Adobe Illustrator',
    mark: { src: 'camp5-mark', alt: '森活營家標誌：手臂是樹幹，葉子長成圓形的樹冠' },
    word: { src: 'camp5-word', alt: '森活營家標準字' },
    parts: [
      { src: 'camp5-mark', title: '標誌', text: '手臂是樹幹，葉子長成樹冠：山林要靠每個來露營的人一起照顧。' },
      { src: 'camp5-sen', title: '森', text: '三個「木」就是三棵樹，樹枝和樹根剛好是筆畫。' },
      { src: 'camp5-huo', title: '活', text: '三點水換成往前的三角形，筆畫尾端收成箭頭，說的是循環再利用。' },
      { src: 'camp5-ying', title: '營', text: '上面兩個「火」是營火，中間架一根木柴，下面是帳篷。' },
      { src: 'camp5-jia', title: '家', text: '點換成寶特瓶，撇換成葉子，旁邊放回收標誌：把回收帶回家。' },
    ],
    wire: '同一份 Illustrator 原稿的線稿。標誌 181 條路徑，標準字 102 條路徑，每個節點都可以再編輯。',
  },
  decisions: [
    {
      image: 'd1',
      title: '點數怎麼來、怎麼用，都有紀錄',
      problem: '網站只寫「回收換點數」，看不出怎麼拿、能換什麼。',
      approach: '我把點數做成像存摺一樣的明細',
      detail: '，寫明日期、來源和用途，並列出可以換的商品。',
      result: '會員看得懂做回收的好處，餘額也對得起來。',
    },
    {
      image: 'd2',
      title: '會員和營主，看同一筆訂單',
      problem: '會員、營主、後台原本是三個分開的專案，資料接不起來。',
      approach: '我把入住、退房、審核回收都放進同一筆訂單',
      detail: '。',
      result: '營主核發點數，會員馬上看到；退回時也會附上原因。',
    },
    {
      image: 'd3',
      title: '送出前，再檢查一次營位',
      problem: '沒有檢查剩幾帳，兩個人同時訂就可能超訂。',
      approach: '我在日曆標出已滿的日期，送出時再檢查一次',
      detail: '。',
      result: '營位不夠就不能送出，不會付了錢卻沒位子。',
    },
  ],
  diagrams: {
    title: '從訂位到換用品，誰負責哪一段',
    flows: [
      {
        title: '使用者流程',
        note: '訂位到換購的完整循環：露營者、營主、平台各自負責哪一段，付款失敗時又怎麼回到上一步。',
        src: 'cases/arch/camp5-flow.webp?v=3',
        w: 2400,
        h: 2560,
      },
      {
        title: '資訊架構',
        note: '前台、帳號、會員中心、營主中心、管理後台五區；橘色框是核心流程會經過的頁面，數字代表前往的順序。',
        src: 'cases/arch/camp5-ia.webp?v=3',
        w: 2400,
        h: 2578,
      },
    ],
    roles: [
      {
        title: '訪客',
        note: '看看有哪些營地和露營用品，決定要不要註冊。',
        src: 'cases/arch/camp5-role-visitor.webp?v=3',
        w: 2400,
        h: 1854,
      },
      {
        title: '會員',
        note: '訂到想要的營位；把回收物換成點數，折抵露營用品。',
        src: 'cases/arch/camp5-role-camper.webp?v=3',
        w: 2400,
        h: 2250,
      },
      {
        title: '營主',
        note: '把營地上架、看房況和訂單，入住退房時審核回收、發點數。',
        src: 'cases/arch/camp5-role-owner.webp?v=3',
        w: 2400,
        h: 1770,
      },
      {
        title: '管理者',
        note: '審核營地、處理商品出貨與客服，掌握整體營運狀況。',
        src: 'cases/arch/camp5-role-admin.webp?v=3',
        w: 2400,
        h: 1812,
      },
    ],
  },

  // 主要畫面。detail 是點開大圖時的說明，沒寫就用 text
  shots: [
    {
      image: '01',
      title: '首頁',
      text: '用三個步驟介紹怎麼使用',
      who: '訪客',
      detail:
        '第一次進站時，右邊會出現一張小卡片，說明這個網站怎麼用（訂營位 → 交回收物 → 用點數換用品）。關掉之後，隨時可以按右下角的「?」再打開。',
    },
    { image: '02', title: '營地列表', text: '用地區、環境、價格找營地', who: '訪客' },
    {
      image: '03',
      title: '訂位',
      text: '選日期，確認訂房資訊',
      who: '會員',
      detail:
        '訂單送出後先是「待付款」，要等綠界通知付款成功、確認金額沒錯，才會變成已付款。頁面上也寫了測試用卡號，並註明不會真的扣款。',
    },
    { image: '04', title: '點數商城', text: '用點數折抵露營用品', who: '會員' },
    { image: '05', title: '營主總覽', text: '今天要入住和退房的客人', who: '營主' },
    {
      image: '06',
      title: '營運總覽',
      text: '營收、待審核的營地和操作紀錄',
      who: '管理者',
      detail: '這是原本專題沒有的角色。審核營地、出貨、補扣點數都會留下紀錄，誰在什麼時候做了什麼，都查得到。',
    },
  ],

  // 「更多說明」裡的內容
  problems: [
    {
      title: '三套前台、三套後台，流程斷在中間',
      text: '會員、營主、後台各是一個專案，共用一個資料庫。訂位做完了，營主那邊看不到入住；回收記下了，點數卻沒有地方發。',
      cause: '系統是照組員的分工切開的，沒有照使用者實際的使用順序來規劃。',
    },
    {
      title: '點數只是一句標語',
      text: '「回收換點數」是整個網站的重點，但畫面上看不出點數怎麼來、能換什麼、每一筆是哪來的，會員自然不知道做環保有什麼用。',
      cause: '點數只被當成宣傳用語，沒有當成一筆一筆查得到的資料來設計。',
    },
    {
      title: '作品沒辦法讓人實際試用',
      text: '原本只能在組員的電腦上跑。就算放上網路，每個訪客都能改資料，下一個人打開，看到的就是被改亂的畫面。',
      cause: '當初沒有把「給別人試用」當成需要設計的一部分。',
    },
    {
      title: '錢和點數可能算錯',
      text: '沒有串金流；同一個時段沒檢查還剩幾帳，可能會超訂；點數加減也沒有防護，兩個人同時操作就可能算錯。',
      cause: '驗收時只看畫面有沒有做出來，沒有確認錢和點數算得對不對。',
    },
  ],
  system: {
    title: '設計稿和網站一致',
    note: '配色和山形版型沿用原本的設計稿：米褐和自然綠當底色，橘紅色只用在主要按鈕。原本沒有的付款、會員中心、營主中心、管理後台，我都補上了。\n每個網頁畫面都有對應的 Figma 設計稿（電腦版 1440px、手機版 390px），並一張張跟網站比對，確保兩邊一致。\n另外，每位訪客進站都會拿到自己的一份示範資料，可以放心亂點，24 小時後會自動清除。',
  },
  disclaimer:
    '原始專題由資展國際 MFEE22 第五組五位成員一起企劃和開發，其中 LOGO 與標準字由我個人設計；這個版本由我個人重新製作。網站上的營地、商品、人名都是虛構的示範資料，照片只用於作品集展示；付款使用綠界測試環境，不會真的扣款。以 AI 協作開發。',
}
