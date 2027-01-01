import { useEffect } from 'react'
import { Button, StatusTag, Stepper, Card } from '../../lib'
import { H2, H3, P, Page, Demo, Code } from '../kit'
import { DAYS, withDay } from '../sample'

export function Home() {
  useEffect(() => { document.title = '教育機構系統設計規範 EDS｜蔡岳樺' }, [])
  return (
    <article className="d-page d-page--wide">
      <div className="d-hero">
        <div>
          <p className="d-kicker">EDS · v1.0 · 2026</p>
          <h1 className="d-h1">教育機構系統設計規範</h1>
          <p className="d-lead">給學校與公部門系統用的設計規範和 React 元件庫。這類系統長得都很像：學生送申請、老師審核、承辦人核准；畫面不外乎表單、表格和狀態。把反覆出現的做法定下來，新系統就不用每次從頭想。</p>
          <div className="eds d-row">
            <a className="eds-btn eds-btn--primary eds-btn--lg" href="#/playground">線上試用審核流程</a>
            <a className="eds-btn eds-btn--secondary eds-btn--lg" href="#/components/button">看元件</a>
          </div>
          <p className="d-note" style={{ marginTop: 14 }}><span className="d-wide">右上角</span><span className="d-narrow">選單裡</span>的色塊可以切換學校主色，整個網站的元件會一起換色。</p>
        </div>
        <div className="d-hero__art eds">
          <div style={{ padding: 20, display: 'grid', gap: 16 }}>
            <Stepper steps={[{ label: '填寫申請' }, { label: '導師審核' }, { label: '系辦核准' }, { label: '完成' }]} current={2} responsive={false} />
            <Card title="王小明・事假 2 天" actions={<StatusTag status="reviewing" label="待系辦審核" />}>
              <p style={{ margin: '0 0 14px', color: 'var(--eds-n-600)', fontSize: 14 }}>{withDay(DAYS.personal2.from)}～ {withDay(DAYS.personal2.to)}，附件 1 份</p>
              <div className="eds-btn-group"><Button>核准</Button><Button variant="secondary">退回補件</Button></div>
            </Card>
          </div>
        </div>
      </div>
      <div className="d-stats">
        <div><b>15</b><span>個元件</span></div>
        <div><b>3</b><span>個頁面模式</span></div>
        <div><b>3</b><span>套學校主題</span></div>
        <div><b>AA</b><span>無障礙對比</span></div>
      </div>
      <H2>從這裡開始</H2>
      <div className="d-cards">
        <a className="d-card" href="#/principles"><i>01 · PRINCIPLES</i><b>設計原則</b><span>五條原則，決定元件為什麼長這樣。</span></a>
        <a className="d-card" href="#/color"><i>02 · FOUNDATIONS</i><b>色彩與學校主題</b><span>主色可換、狀態色不換，每個顏色都附對比數值。</span></a>
        <a className="d-card" href="#/playground"><i>03 · PLAYGROUND</i><b>線上試用</b><span>切換學生、導師、系辦三種身分，走一次請假審核。</span></a>
      </div>
      <div className="d-source">
        <b>這套規範從哪裡來</b><br />
        整理自我作品集裡公開的系統（智慧排課與分班系統、資安技能學院、英語檢定練習平台、築站 CMS 後台），加上工作上做校務與公部門系統時反覆遇到的做法：多角色申請審核、表單驗證、資料表格、狀態標籤。內容都已去識別化，畫面裡的人名與資料皆為虛構。以 AI 協作開發。
      </div>
    </article>
  )
}

const PRINCIPLES: [string, string, string][] = [
  ['下一步是誰，一眼就要知道', '審核系統裡最常被問的問題是「我的申請現在在誰那裡？」。狀態標籤寫出下一個動作的人（待導師審核），申請進度把每一關攤開。', '狀態標籤、申請進度、審核紀錄'],
  ['顏色不是唯一的線索', '色弱、黑白列印、陽光下的手機都會讓顏色失效。每個狀態都同時有文字與圓點形狀；錯誤訊息有圖示和文字，不只是紅框。', '狀態標籤、表單錯誤、提示'],
  ['表單一次說清楚', '必填、格式、檔案大小在填之前就寫出來；錯誤訊息寫「怎麼改」而不是「錯誤」；送出前把整份內容再給使用者看一次。', '表單欄位、附件上傳、申請表單'],
  ['表格在手機上變成卡片', '承辦人用桌機一次處理幾十筆，學生用手機看自己的一筆。同一張表格在窄螢幕自動改成卡片，操作按鈕不會被裁掉。', '資料表格、篩選與分頁'],
  ['主色可以換，規則不能換', '每所學校都有校色。主色只是一組變數，換掉不影響狀態色、間距和元件行為，所以 21 所學校的系統可以共用同一套元件。', '色彩與學校主題'],
]
export function Principles() {
  return (
    <Page kicker="開始 · PRINCIPLES" title="設計原則" lead="元件的每個細節都回到這五條。做新畫面卡住的時候，先問它違反了哪一條。">
      <div className="d-principles">
        {PRINCIPLES.map(([t, d, used], i) => (
          <div className="d-principle" key={t}>
            <span>{String(i + 1).padStart(2, '0')}</span>
            <div><h3>{t}</h3><p>{d}</p></div>
            <div><p className="d-note">相關元件</p><p style={{ fontSize: 14 }}>{used}</p></div>
          </div>
        ))}
      </div>
    </Page>
  )
}

export function A11y() {
  return (
    <Page kicker="開始 · ACCESSIBILITY" title="無障礙（AA）" lead="公部門網站要通過無障礙檢測，這也是我工作上最常幫客戶修的問題。下面是每個元件都已經做到、做新畫面時也要守住的項目。">
      <H2>色彩與文字</H2>
      <ul className="d-ul">
        <li><b>文字對比至少 4.5:1</b>：輔助文字用 n-500（對白底 5.2:1），不用更淺的灰。</li>
        <li><b>表單框線至少 3:1</b>：輸入框邊框用 n-400（3.4:1），看得出哪裡可以填。</li>
        <li><b>狀態不只靠顏色</b>：標籤有文字與圓點；錯誤有圖示＋文字。</li>
      </ul>
      <H2>鍵盤</H2>
      <ul className="d-ul">
        <li>所有操作都能只用鍵盤完成；焦點框是 2px 主色加 2px 白邊，在任何底色上都看得見。</li>
        <li>頁籤用左右鍵切換、Home／End 到頭尾；身分切換用方向鍵。</li>
        <li>對話框打開時焦點移進去、Tab 不會跑到背景，按 Esc 關閉後焦點回到原本的按鈕。</li>
      </ul>
      <H2>螢幕閱讀器</H2>
      <ul className="d-ul">
        <li>欄位的標籤、說明、錯誤訊息用 <span className="d-code-inline">aria-describedby</span> 接在一起，錯誤會被念出來。</li>
        <li>表格有標題（caption）、可以排序的欄位會念出目前的排序方向。</li>
        <li>申請進度念出「目前步驟」「已退回」；提示訊息用 live region，不打斷操作。</li>
      </ul>
      <H2>觸控與縮放</H2>
      <ul className="d-ul">
        <li>可以點的地方至少 40px，大按鈕 48px；手機上的對話框從底部滑出，按鈕撐滿寬度。</li>
        <li>頁面放大到 200% 不會被裁切；系統設定「減少動態」時關掉動畫。</li>
      </ul>
    </Page>
  )
}

const ramp = (pre: string, keys: string[]) => keys.map((k) => [`${pre}-${k}`, `var(--eds-${pre}-${k})`])
function Swatches({ items }: { items: [string, string, string?, string?][] }) {
  return (
    <div className="d-swatches">
      {items.map(([name, v, note, aa]) => (
        <div className="d-sw" key={name}>
          <div className="d-sw__chip" style={{ background: v }}>{aa && <span className="d-aa">{aa}</span>}</div>
          <div className="d-sw__meta"><b>{name}</b><code>{note}</code></div>
        </div>
      ))}
    </div>
  )
}
export function Color() {
  return (
    <Page kicker="基礎 · COLOR" title="色彩與學校主題" lead="顏色分成三組：主色（可以依學校換）、中性色、狀態色（不隨主題改變）。Figma 的樣式名稱和程式的 CSS 變數一一對應。">
      <H2>主色（可換）</H2>
      <P>用<span className="d-wide">右上角</span><span className="d-narrow">選單裡</span>的色塊切換深青藍、墨綠、酒紅三套主題，下面的色票和整個網站會一起換。主色 600 是按鈕與連結，700 是滑過，50／100 是選取的底色。</P>
      <Swatches items={ramp('primary', ['50', '100', '200', '500', '600', '700', '800']).map(([n, v]) => [n, v, `--eds-${n}`, n.endsWith('600') ? '白字 7:1' : undefined])} />
      <H2>中性色</H2>
      <P>偏暖的灰，長時間看表格比冷灰舒服。n-400 是表單框線（對白底 3.4:1），n-500 是最淺的文字色（5.2:1）。</P>
      <Swatches items={(['0', '25', '50', '100', '200', '300', '400', '500', '600', '700', '800', '900'] as const).map((k) => [`n-${k}`, `var(--eds-n-${k})`, `--eds-n-${k}`, k === '400' ? '框線 3.4:1' : k === '500' ? '文字 5.2:1' : undefined])} />
      <H2>狀態色（不隨主題改變）</H2>
      <P>每個狀態一組文字色＋淺底，文字對淺底都在 5:1 以上。同一個畫面最多用到五種狀態色。</P>
      <Demo title="狀態色用在標籤上">
        <div className="d-row"><StatusTag status="draft" /><StatusTag status="pending" /><StatusTag status="reviewing" /><StatusTag status="approved" /><StatusTag status="returned" /><StatusTag status="withdrawn" /></div>
      </Demo>
      <Swatches items={[
        ['success', 'var(--eds-success-bg)', '#2B6E46 / #E5F3EA', '5.4:1'], ['warning', 'var(--eds-warning-bg)', '#8A5A0E / #FBF0DC', '5.2:1'],
        ['info', 'var(--eds-info-bg)', '#1F5A96 / #E4EDF8', '6.0:1'], ['danger', 'var(--eds-danger-bg)', '#A8342B / #FAE5E3', '5.5:1'], ['neutral', 'var(--eds-neutral-bg)', '#5B5650 / #EEECE8', '6.2:1'],
      ]} />
      <H2>在程式裡換主題</H2>
      <Code>{`<html data-eds-theme="green">   // teal（預設）· green · wine
/* 新學校：只要定義一組主色 */
[data-eds-theme='ncku'] {
  --eds-primary-600: #8C1B26;
  --eds-primary-700: #74161F;
}`}</Code>
    </Page>
  )
}

const TYPE: [string, string, string, string][] = [
  ['text-3xl', '30px', '700 / 1.1', '數字卡的大數字'], ['text-2xl', '24px', '700 / 1.3', '頁面標題'], ['text-xl', '20px', '700 / 1.3', '對話框標題'],
  ['text-lg', '18px', '700 / 1.3', '卡片標題'], ['text-md', '16px', '400 / 1.6', '內文、輸入框'], ['text-sm', '14px', '400–700 / 1.6', '表格、標籤、按鈕'], ['text-xs', '12px', '400–500 / 1.5', '說明、錯誤訊息、時間'],
]
export function Type() {
  return (
    <Page kicker="基礎 · TYPOGRAPHY" title="字級" lead="一律用 Noto Sans TC（Windows 退回微軟正黑體）。中文內文 16px、行高 1.6；表格和後台密度高，用 14px。數字用等寬數字，欄位才對得齊。">
      <div className="d-table-wrap eds" style={{ marginTop: 24 }}>
        <table className="d-table d-table--type">
          <thead><tr><th>名稱</th><th>大小</th><th>粗細 / 行高</th><th>用在</th><th>範例</th></tr></thead>
          <tbody>{TYPE.map(([n, s, w, u]) => <tr key={n}><td className="t-name"><code>--eds-{n}</code></td><td className="t-size">{s}</td><td className="t-weight">{w}</td><td className="t-use">{u}</td><td className="t-demo" style={{ fontSize: s, fontWeight: w.startsWith('700') ? 700 : 400, lineHeight: 1.3, whiteSpace: 'nowrap' }}>申請審核 2026</td></tr>)}</tbody>
        </table>
      </div>
      <H3>規則</H3>
      <ul className="d-ul">
        <li>一個畫面最多三種字級；強調用粗細，不用顏色。</li>
        <li>標題不加句號；按鈕寫動作（「送出申請」），不寫「確定」。</li>
        <li>日期一律 <span className="d-code-inline">2026/12/18（五）</span>，時間 24 小時制。</li>
      </ul>
    </Page>
  )
}

export function Space() {
  const sp = [1, 2, 3, 4, 5, 6, 8, 10, 12]
  return (
    <Page kicker="基礎 · SPACING" title="間距、圓角與陰影" lead="間距都是 4 的倍數。元件內部用 8～16px，區塊之間用 24～48px；同一組的東西靠近、不同組拉開。">
      <Demo title="間距">
        <div className="d-col" style={{ gap: 10 }}>
          {sp.map((n) => <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 13 }}><code style={{ width: 120, fontFamily: 'var(--eds-font-mono)' }}>--eds-space-{n}</code><span style={{ width: n * 4, height: 16, background: 'var(--eds-primary-200)', borderRadius: 2 }} /><span style={{ color: 'var(--eds-n-500)' }}>{n * 4}px</span></div>)}
        </div>
      </Demo>
      <H2>圓角</H2>
      <Demo>
        <div className="d-tiles d-tiles--4">
          {[['sm', '4px', '核取方塊'], ['md', '6px', '按鈕、輸入框'], ['lg', '10px', '卡片、表格、對話框'], ['full', '999px', '狀態標籤']].map(([k, v, u]) => (
            <div key={k} style={{ textAlign: 'center', fontSize: 13 }}><div style={{ width: 96, height: 64, margin: '0 auto 8px', background: 'var(--eds-n-0)', border: '1px solid var(--eds-n-300)', borderRadius: `var(--eds-radius-${k})` }} /><b>{k}</b> · {v}<br /><span style={{ color: 'var(--eds-n-500)' }}>{u}</span></div>
          ))}
        </div>
      </Demo>
      <H2>陰影</H2>
      <Demo bg="grid">
        <div className="d-tiles d-tiles--3">
          {[['sm', '卡片'], ['md', '浮動選單'], ['lg', '對話框、提示']].map(([k, u]) => (
            <div key={k} style={{ height: 90, background: 'var(--eds-n-0)', borderRadius: 'var(--eds-radius-lg)', boxShadow: `var(--eds-shadow-${k})`, display: 'grid', placeContent: 'center', textAlign: 'center', fontSize: 13 }}><b>shadow-{k}</b><span style={{ color: 'var(--eds-n-500)' }}>{u}</span></div>
          ))}
        </div>
      </Demo>
    </Page>
  )
}
