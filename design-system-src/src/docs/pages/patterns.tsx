import { useState } from 'react'
import { Card, useToast } from '../../lib'
import { H2, Page, P } from '../kit'
import { ApplyForm, LeaveDetail, ReviewList, type Leave } from './playground'

const SAMPLE: Leave[] = [
  { id: 'A1203', name: '王小明', sid: 'B11203045', cls: '資管二甲', type: '事假', from: '2026/12/18', to: '2026/12/19', days: 2, reason: '家中有事需返鄉處理。', files: [{ name: '家長同意書.jpg', size: 286000 }], status: 'pending', stage: 1, updated: '12/16 09:12',
    log: [{ kind: 'submit', who: '王小明', role: '學生', action: '送出事假申請（2 天）', time: '12/16 09:12' }] },
  { id: 'A1205', name: '張家瑋', sid: 'B11203063', cls: '資管二甲', type: '喪假', from: '2026/12/21', to: '2026/12/25', days: 5, reason: '祖父過世，返鄉參加告別式。', files: [{ name: '訃聞.pdf', size: 320000 }], status: 'pending', stage: 1, updated: '12/17 11:02',
    log: [{ kind: 'submit', who: '張家瑋', role: '學生', action: '送出喪假申請（5 天）', time: '12/17 11:02' }] },
  { id: 'A1206', name: '吳佩珊', sid: 'B11203038', cls: '資管二甲', type: '病假', from: '2026/12/17', to: '2026/12/17', days: 1, reason: '腸胃炎就醫。', files: [], status: 'pending', stage: 1, updated: '12/17 08:15',
    log: [{ kind: 'submit', who: '吳佩珊', role: '學生', action: '送出病假申請（1 天）', time: '12/17 08:15' }] },
]

export function ApplyPattern() {
  const toast = useToast()
  return (
    <Page kicker="模式 · APPLY FORM" title="申請表單" lead="學生最常用手機填。規則寫在欄位旁邊、送出時一次列出所有要修正的地方，送出前再給一次確認畫面。">
      <H2>重點</H2>
      <ul className="d-ul">
        <li><b>依假別調整必填</b>：選了病假 3 天以上、公假、喪假，「證明文件」才變成必填，提示文字跟著換。</li>
        <li><b>送出時才檢查</b>：不在使用者還沒填完時就跳錯誤；按下送出後，頁首列出所有錯誤，欄位下方各自寫怎麼改。</li>
        <li><b>確認畫面</b>：把整份內容再列一次，寫出接下來交給誰審核。</li>
      </ul>
      <div className="eds" style={{ marginTop: 24, maxWidth: 640 }}>
        <Card title="新增請假申請"><ApplyForm onSubmit={() => toast({ tone: 'success', text: '（示範）已送出申請' })} /></Card>
      </div>
    </Page>
  )
}

export function ListPattern() {
  const toast = useToast()
  return (
    <Page kicker="模式 · REVIEW LIST" title="審核清單" wide lead="審核者一次面對很多筆。頁籤分開「待我審核」和「已處理」、篩選列在表格上方、勾選後才出現批次操作。手機上表格變成卡片。">
      <div className="eds" style={{ marginTop: 24 }}>
        <ReviewList rows={SAMPLE} role="tutor" onOpen={(id) => { const l = SAMPLE.find((x) => x.id === id)!; toast({ tone: 'info', text: `（示範）打開${l.name}的${l.type}申請` }) }} onBulk={(ids) => toast({ tone: 'success', text: `（示範）核准 ${ids.length} 筆` })} />
      </div>
      <p className="d-p d-p--after">完整的互動（核准後資料真的會移到下一關）在「<a href="#/playground">線上試用</a>」。</p>
    </Page>
  )
}

export function DetailPattern() {
  const toast = useToast()
  const [l, setL] = useState<Leave>(SAMPLE[0])
  return (
    <Page kicker="模式 · REVIEW DETAIL" title="審核詳情" lead="審核者要在一個畫面裡做決定：上面是進度、中間是申請內容、下面是審核紀錄，動作按鈕放最後。退回一定要寫原因。">
      <div className="eds" style={{ marginTop: 24, maxWidth: 560 }}>
        <LeaveDetail l={l} role="tutor"
          onApprove={() => { setL({ ...l, status: 'reviewing', stage: 2, log: [...l.log, { kind: 'approve', who: '林老師', role: '導師', action: '核准', time: '12/17 08:31' }] }); toast({ tone: 'success', text: '已核准，交給系辦' }) }}
          onReturn={(note) => { setL({ ...l, status: 'returned', note, log: [...l.log, { kind: 'return', who: '林老師', role: '導師', action: '退回補件', time: '12/17 08:31', note }] }); toast({ tone: 'success', text: '已退回' }) }} />
      </div>
      <p className="d-note" style={{ marginTop: 12 }}>按「核准」或「退回補件」看看畫面怎麼變；<a href="#/patterns/detail" onClick={() => setL(SAMPLE[0])}>重設</a>。</p>
    </Page>
  )
}

export function Resources() {
  return (
    <Page kicker="資源 · RESOURCES" title="Figma 與程式碼" lead="Figma 元件檔和這個網站用的是同一套數值：色彩、字級、間距是 Figma 變數，也是同名的 CSS 變數；元件做成 Figma 變體。">
      <H2>Figma 元件檔</H2>
      <P>內容：設計變數（色彩 54 個，含三套學校主題色盤；間距、圓角、控制高度、字級 23 個）、文字與陰影樣式、元件庫（9 組元件、76 個變體，全部綁定變數），以及這個網站的桌機、平板、手機畫面，都接好了原型連線。</P>
      <p className="d-p" id="figma-link"><a href="https://www.figma.com/design/s5AxDi1WRVVJbPdfWGSEA5/" target="_blank" rel="noopener noreferrer">打開 Figma 設計檔 ↗</a>　·　<a href="https://www.figma.com/proto/s5AxDi1WRVVJbPdfWGSEA5/?node-id=36-299&starting-point-node-id=36%3A299&scaling=scale-down-width&content-scaling=fixed&hide-ui=1" target="_blank" rel="noopener noreferrer">播放原型 ↗</a></p>
      <H2>在專案裡使用</H2>
      <pre className="d-code"><code>{`import { Button, Field, TextInput, StatusTag, DataTable } from './eds'
import './eds/tokens.css'
import './eds/components.css'

<html data-eds-theme="teal">   // 換學校主色：teal · green · wine`}</code></pre>
      <H2>技術</H2>
      <ul className="d-ul">
        <li>React 18、TypeScript，除了 React 沒有其他套件；樣式是純 CSS 變數，任何框架都能套用。</li>
        <li>每個元件都照 WAI-ARIA 的鍵盤與螢幕閱讀器規範做（頁籤、對話框、單選、表格排序）。</li>
        <li>原始碼：<a href="https://github.com/tim2131/portfolio/tree/main/design-system-src" target="_blank" rel="noopener noreferrer">GitHub（作品集 repository 的 design-system-src 資料夾）</a>。以 AI 協作開發。</li>
        <li>版本紀錄見<a href="#/changelog">版本紀錄</a>；參考過的設計系統見<a href="#/references">參考的設計系統</a>。</li>
      </ul>
    </Page>
  )
}
