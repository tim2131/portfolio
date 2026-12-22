import { H2, Page, P } from '../kit'

const REFS: { name: string; by: string; url: string; took: string; here: string; diff: string }[] = [
  { name: 'GOV.UK Design System', by: '英國政府數位服務署', url: 'https://design-system.service.gov.uk/',
    took: '錯誤摘要放在表單最上方、每個欄位下方寫怎麼改；標籤固定在輸入框上方；用白話寫說明。',
    here: '申請表單送出時一次列出所有錯誤，點錯誤可以跳到欄位；欄位說明寫在框下方。',
    diff: '中文長度和英文不同：錯誤訊息控制在一行內，手機上不換成兩三行。' },
  { name: 'Carbon', by: 'IBM', url: 'https://carbondesignsystem.com/',
    took: '設計變數分層命名；資料表格勾選後才出現批次操作列；頁面上的提示和右下角通知分開用。',
    here: '色彩、間距、圓角都是同名的 CSS 變數與 Figma 樣式；審核清單勾選後出現「批次核准」列。',
    diff: '後台承辦人常用筆電小螢幕，表格預設 14px、列高 48px，比 Carbon 預設密一點。' },
  { name: 'Atlassian Design System', by: 'Atlassian', url: 'https://atlassian.design/',
    took: '狀態標籤（Lozenge）用固定的幾種顏色代表固定的意思；空狀態要寫下一步。',
    here: '六種申請狀態各有固定顏色、圓點形狀與文字；空狀態附一顆按鈕（新增申請、清除篩選）。',
    diff: '狀態一定同時有文字與形狀（草稿空心、已撤回外框），黑白列印也分得出來。' },
  { name: 'Primer', by: 'GitHub', url: 'https://primer.style/',
    took: '時間軸（Timeline）呈現一件事的歷程；每個元件文件都有屬性表與無障礙說明。',
    here: '審核紀錄用時間軸：誰、何時、做了什麼、說了什麼；每個元件頁都有屬性表。',
    diff: '退回意見用紅色底框標出來，學生一眼找到要補什麼。' },
  { name: 'Polaris', by: 'Shopify', url: 'https://polaris.shopify.com/',
    took: '「建議／避免」並排示範；頁首包含麵包屑、標題和這一頁的主要動作；一個畫面一個主要按鈕。',
    here: '元件頁用建議／避免對照；頁首與麵包屑元件；按鈕規則「一個畫面只有一個主要按鈕」。',
    diff: '學校系統的主色依校色更換，所以主要按鈕的顏色是變數，規則本身不變。' },
]

export function References() {
  return (
    <Page kicker="開始 · REFERENCES" title="參考的設計系統" lead="做這套規範之前，我把五套公開的設計系統讀過一輪，挑出跟「申請、審核、表格」最相關的做法，再依中文介面和學校系統的情況調整。">
      <H2>對照表</H2>
      <div className="d-table-wrap">
        <table className="d-table d-table--stack d-ref">
          <thead><tr><th>設計系統</th><th>參考的地方</th><th>在 EDS 的做法</th><th>為什麼不完全照抄</th></tr></thead>
          <tbody>
            {REFS.map((r) => (
              <tr key={r.name}>
                <td data-label="設計系統"><a href={r.url} target="_blank" rel="noopener noreferrer"><b>{r.name}</b></a><small>{r.by}</small></td>
                <td data-label="參考的地方">{r.took}</td>
                <td data-label="在 EDS 的做法">{r.here}</td>
                <td data-label="為什麼不完全照抄">{r.diff}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <H2>共同的結論</H2>
      <ul className="d-ul">
        <li><b>文件網站的結構</b>：左側目錄、右側「本頁內容」、上方搜尋、每個元件頁都有範例、程式碼、屬性表與建議／避免。這個網站照這個結構做。</li>
        <li><b>無障礙寫在每個元件裡</b>：鍵盤怎麼操作、螢幕閱讀器會念什麼，不另外放一頁就算了。</li>
        <li><b>設計變數是 Figma 和程式的共同語言</b>：同一個名字在兩邊代表同一個值，改一次兩邊都換。</li>
      </ul>
      <P>以上設計系統的名稱屬於各自的公司與機關；這裡只記錄我參考了哪些公開的做法，EDS 的元件與程式碼都是自己寫的。</P>
    </Page>
  )
}

const LOG: { v: string; date: string; items: string[] }[] = [
  { v: '1.0.0', date: '2026-12-21', items: [
    '首次公開：15 個元件、3 個頁面模式（申請表單、審核清單、審核詳情）、3 套學校主題（深青藍、墨綠、酒紅）。',
    '線上試用：學生、導師、系辦三種身分的請假審核流程，資料存在瀏覽器裡，可以重設。',
    '文件網站：搜尋（⌘K／Ctrl+K）、右側本頁內容、頁尾、參考的設計系統對照表。',
    '所有顏色組合通過 WCAG 2.1 AA 對比；元件支援鍵盤操作與螢幕閱讀器。',
  ] },
]

export function Changelog() {
  return (
    <Page kicker="資源 · CHANGELOG" title="版本紀錄" lead="版本號照語意化版本：修正問題加第三碼、新增元件或屬性加第二碼、會讓舊程式要改寫的變動加第一碼。">
      {LOG.map((l) => (
        <section key={l.v} className="d-log">
          <h2 className="d-h2" id={'v' + l.v.replace(/\./g, '-')}>v{l.v}<small>{l.date}</small></h2>
          <ul className="d-ul">{l.items.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
      ))}
    </Page>
  )
}
