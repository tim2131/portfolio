import { useState, type ReactNode } from 'react'
import {
  Alert, Breadcrumb, Button, ButtonGroup, Card, Checkbox, ConfirmDialog, DataTable, EmptyState, Field, FileUpload, FilterBar, FilterChips,
  IconInbox, IconPlus, IconRefresh, Modal, PageHeader, Pagination, RadioGroup, Select, StatCard, StatusTag, Stepper, Tabs, TextInput, Textarea, Timeline,
  BulkBar, useToast, type Column, type Sort, type Status, type UploadItem, IconSend,
} from '../../lib'
import { Demo, DoDont, H2, P, Page, Props } from '../kit'
import { ago, DAYS, DUE, TERM, withDay } from '../sample'

export type CompDoc = { slug: string; name: string; en: string; render: () => ReactNode }

/* 共用示範資料（虛構） */
type Req = { id: string; name: string; sid: string; type: string; date: string; days: number; status: Status }
export const SAMPLE: Req[] = [
  { id: 'A1203', name: '王小明', sid: 'B11203045', type: '事假', date: DAYS.personal2.from, days: 2, status: 'pending' },
  { id: 'A1198', name: '陳怡君', sid: 'B11203012', type: '病假', date: DAYS.on(1).from, days: 1, status: 'reviewing' },
  { id: 'A1191', name: '林志豪', sid: 'B11203077', type: '公假', date: DAYS.official3.from, days: 3, status: 'returned' },
  { id: 'A1187', name: '黃雅婷', sid: 'B11203021', type: '事假', date: DAYS.on(5).from, days: 1, status: 'approved' },
  { id: 'A1180', name: '張家瑋', sid: 'B11203063', type: '喪假', date: DAYS.funeralPast5.from, days: 5, status: 'approved' },
  { id: 'A1176', name: '吳佩珊', sid: 'B11203038', type: '病假', date: DAYS.on(12).from, days: 2, status: 'withdrawn' },
]

function ButtonDoc() {
  const [loading, setLoading] = useState(false)
  return (
    <Page kicker="元件 · BUTTON" title="按鈕" lead="一個畫面只有一個主要按鈕。按鈕上寫動作本身（送出申請、核准），不寫「確定」「是」。">
      <Demo title="四種樣式" code={`<Button>送出申請</Button>
<Button variant="secondary">儲存草稿</Button>
<Button variant="ghost">取消</Button>
<Button variant="danger">刪除申請</Button>`}>
        <ButtonGroup><Button>送出申請</Button><Button variant="secondary">儲存草稿</Button><Button variant="ghost">取消</Button><Button variant="danger">刪除申請</Button></ButtonGroup>
      </Demo>
      <Demo title="尺寸、圖示、處理中、停用" code={`<Button size="sm">小</Button>
<Button size="lg" icon={<IconSend />}>送出申請</Button>
<Button loading>送出中</Button>
<Button disabled>已截止</Button>
<Button variant="secondary" icon={<IconRefresh />} label="重新整理" />`}>
        <ButtonGroup>
          <Button size="sm">小</Button><Button>中（預設）</Button><Button size="lg" icon={<IconSend size={18} />}>送出申請</Button>
          <Button loading={loading} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1600) }}>{loading ? '送出中' : '按我試試'}</Button>
          <Button disabled>已截止</Button><Button variant="secondary" icon={<IconRefresh size={16} />} label="重新整理" />
        </ButtonGroup>
      </Demo>
      <H2>屬性</H2>
      <Props rows={[
        ['variant', "'primary' | 'secondary' | 'ghost' | 'danger'", 'primary', '主要動作、次要動作、低調連結、會刪除資料的動作'],
        ['size', "'sm' | 'md' | 'lg'", 'md', '32／40／48px 高；觸控為主的畫面用 lg'],
        ['loading', 'boolean', 'false', '處理中：顯示轉圈、按鈕停用，避免重複送出'],
        ['icon', 'ReactNode', '', '圖示；只有圖示時一定要給 label'],
        ['label', 'string', '', '只有圖示的按鈕給螢幕閱讀器念的文字'],
        ['block', 'boolean', 'false', '撐滿寬度（手機的對話框按鈕）'],
      ]} />
      <H2>用法</H2>
      <DoDont doArt={<ButtonGroup><Button variant="secondary">取消</Button><Button>送出申請</Button></ButtonGroup>} doText="主要按鈕放右邊，一個畫面只有一個。"
        dontArt={<ButtonGroup><Button>取消</Button><Button>確定</Button><Button>送出</Button></ButtonGroup>} dontText="三個一樣重的按鈕，使用者要讀完才知道按哪個。" />
    </Page>
  )
}

function FieldDoc() {
  const [v, setV] = useState({ sid: 'B1120304', reason: '' })
  const sidErr = v.sid && !/^[A-Z]\d{8}$/.test(v.sid) ? '學號是 1 個英文字母加 8 個數字，例如 B11203045' : ''
  return (
    <Page kicker="元件 · FIELD" title="表單欄位" lead="標籤永遠在輸入框上方（不用浮動標籤，填了字標籤才不會消失）。必填用星號，說明寫在框下方，錯誤訊息告訴使用者怎麼改。">
      <Demo title="文字、選單、多行文字" code={`<Field label="學號" required help="大寫英文字母＋8 位數字" error={err}>
  <TextInput value={sid} onChange={...} />
</Field>
<Field label="假別" required>
  <Select options={['事假','病假','公假']} placeholder="請選擇" />
</Field>
<Field label="請假事由" required>
  <Textarea maxLength={200} value={reason} onChange={...} />
</Field>`}>
        <div className="d-col" style={{ maxWidth: 440 }}>
          <Field label="學號" required help="大寫英文字母＋8 位數字" error={sidErr}><TextInput value={v.sid} onChange={(e) => setV({ ...v, sid: e.target.value.toUpperCase() })} /></Field>
          <Field label="假別" required><Select options={['事假', '病假', '公假', '喪假']} placeholder="請選擇" defaultValue="" /></Field>
          <Field label="請假事由" required><Textarea maxLength={200} placeholder="例如：家中有事需返鄉處理" value={v.reason} onChange={(e) => setV({ ...v, reason: e.target.value })} /></Field>
          <Field label="聯絡電話" optional help="有急事時導師會打這支電話"><TextInput type="tel" inputMode="tel" placeholder="0912-345-678" /></Field>
          <Field label="申請編號"><TextInput readOnly value="A1203" /></Field>
        </div>
      </Demo>
      <H2>屬性（Field）</H2>
      <Props rows={[
        ['label', 'ReactNode', '', '欄位名稱，點了會聚焦到輸入框'],
        ['required / optional', 'boolean', 'false', '必填顯示紅色星號；大部分必填時，改標「選填」的少數欄位'],
        ['help', 'ReactNode', '', '填寫說明，格式、範例寫在這裡'],
        ['error', 'ReactNode', '', '錯誤訊息：說明怎麼改，會被螢幕閱讀器念出來'],
      ]} />
      <H2>用法</H2>
      <DoDont doArt={<div style={{ width: 260 }}><Field label="學號" error="學號是 1 個英文字母加 8 個數字"><TextInput defaultValue="B1120" /></Field></div>} doText="錯誤訊息寫怎麼改，離開欄位才檢查。"
        dontArt={<div style={{ width: 260 }}><Field label="學號" error="格式錯誤"><TextInput defaultValue="B1120" /></Field></div>} dontText="只寫「格式錯誤」，使用者還是不知道要怎麼填。" />
    </Page>
  )
}

function ChoiceDoc() {
  const [type, setType] = useState<'leave' | 'official' | ''>('leave')
  const [agree, setAgree] = useState(false)
  return (
    <Page kicker="元件 · CHOICE" title="勾選與單選" lead="選項少於 5 個用單選按鈕（全部攤開，不用點開選單）；超過就用下拉選單。勾選框的整行文字都可以點。">
      <Demo title="單選、勾選、不確定狀態" code={`<RadioGroup legend="申請類型" name="type" value={type} onChange={setType}
  options={[{ value: 'leave', label: '請假' }, { value: 'official', label: '公假', hint: '需附證明' }]} />
<Checkbox label="我確認以上資料正確" checked={agree} onChange={...} />`}>
        <div className="d-col">
          <RadioGroup legend="申請類型" name="t" value={type} onChange={setType} options={[{ value: 'leave', label: '請假' }, { value: 'official', label: '公假', hint: '需附活動或比賽證明' }]} />
          <Checkbox label="我確認以上資料正確，送出後由導師審核" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <Checkbox label="全選（部分選取）" indeterminate checked={false} onChange={() => {}} />
          <Checkbox label="已截止的選項" disabled />
        </div>
      </Demo>
      <H2>屬性</H2>
      <Props rows={[
        ['legend', 'ReactNode', '', '整組選項的標題（fieldset legend）'],
        ['options', '{ value, label, hint?, disabled? }[]', '', '選項；hint 是選項下方的小字'],
        ['column', 'boolean', 'false', '選項上下排（文字較長時）'],
        ['indeterminate', 'boolean', 'false', '勾選框的「部分選取」，用在表格全選'],
      ]} />
    </Page>
  )
}

function UploadDoc() {
  const [files, setFiles] = useState<UploadItem[]>([{ name: '診斷證明書.pdf', size: 412000 }])
  return (
    <Page kicker="元件 · UPLOAD" title="附件上傳" lead="上傳前就告訴使用者可以傳什麼、多大；傳完列出檔名和大小，可以單獨移除。手機上整塊都可以點。">
      <Demo title="拖曳或點選（示範不會真的上傳）" code={`<Field label="證明文件" required>
  <FileUpload files={files} onChange={setFiles} accept=".pdf,.jpg,.png" maxMB={5} />
</Field>`}>
        <div style={{ maxWidth: 480 }}><Field label="證明文件" required help="病假 3 天以上需附診斷證明"><FileUpload files={files} onChange={setFiles} /></Field></div>
      </Demo>
      <H2>屬性</H2>
      <Props rows={[['files', 'UploadItem[]', '', '目前的檔案（name、size）'], ['accept', 'string', '.pdf,.jpg,.jpeg,.png', '可以上傳的格式'], ['maxMB', 'number', '5', '單檔上限，超過會顯示是哪一個檔案太大']]} />
    </Page>
  )
}

function StatusDoc() {
  return (
    <Page kicker="元件 · STATUS" title="狀態標籤" lead="每一筆申請都看得出走到哪一步。顏色之外一定有文字與圓點；草稿用空心圓，已撤回用外框，黑白列印也分得出來。">
      <Demo title="六種狀態" code={`<StatusTag status="draft" />
<StatusTag status="pending" label="待導師審核" />
<StatusTag status="reviewing" label="待系辦審核" />
<StatusTag status="approved" />
<StatusTag status="returned" />
<StatusTag status="withdrawn" size="sm" />`}>
        <div className="d-row"><StatusTag status="draft" /><StatusTag status="pending" label="待導師審核" /><StatusTag status="reviewing" label="待系辦審核" /><StatusTag status="approved" /><StatusTag status="returned" /><StatusTag status="withdrawn" size="sm" /></div>
      </Demo>
      <H2>屬性</H2>
      <Props rows={[['status', "'draft' | 'pending' | 'reviewing' | 'approved' | 'returned' | 'withdrawn'", '', '決定顏色與預設文字'], ['label', 'string', '', '自訂文字，建議寫出下一個動作的人'], ['size', "'sm' | 'md'", 'md', '表格內用 sm']]} />
      <H2>用法</H2>
      <DoDont doArt={<StatusTag status="pending" label="待導師審核" />} doText="寫出下一步在誰手上，學生就不用打電話問。"
        dontArt={<><StatusTag status="pending" label="處理中" /><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: 'var(--eds-warning-solid)' }} /></>} dontText="「處理中」沒有資訊；只有色點，色弱的人分不出來。" />
    </Page>
  )
}

export function useSampleTable() {
  const toast = useToast()
  const [sort, setSort] = useState<Sort>({ key: 'date', dir: 'desc' })
  const [sel, setSel] = useState<string[]>([])
  const cols: Column<Req>[] = [
    { key: 'name', header: '申請人', primary: true, sortValue: (r) => r.name, render: (r) => <><span className="eds-table__primary">{r.name}</span><span className="eds-table__sub">{r.sid}</span></> },
    { key: 'type', header: '假別', render: (r) => r.type },
    { key: 'date', header: '日期', sortValue: (r) => r.date, render: (r) => r.date },
    { key: 'days', header: '天數', align: 'right', sortValue: (r) => r.days, render: (r) => r.days },
    { key: 'status', header: '狀態', render: (r) => <StatusTag status={r.status} size="sm" /> },
    { key: 'act', header: '操作', actions: true, render: (r) => <Button size="sm" variant="secondary" aria-label={`查看 ${r.name} 的申請`} onClick={() => toast({ tone: 'info', text: `（示範）打開${r.name}的${r.type}申請` })}>查看</Button> },
  ]
  const bulk = (act: string) => { toast({ tone: act === '核准' ? 'success' : 'info', text: `（示範）${act} ${sel.length} 筆` }); setSel([]) }
  return { sort, setSort, sel, setSel, cols, bulk }
}
function TableDoc() {
  const t = useSampleTable()
  const [empty, setEmpty] = useState(false)
  return (
    <Page kicker="元件 · TABLE" title="資料表格" lead="承辦人用桌機一次處理幾十筆，學生用手機看自己的一筆。同一張表格在 720px 以下自動改成卡片，每一格帶欄位名稱，操作按鈕放最下面不會被裁掉。">
      <Demo title="排序、勾選、批次操作（把視窗縮窄看卡片模式）" bg="white" code={`<DataTable caption="待審核申請" columns={columns} rows={rows} rowKey={(r) => r.id}
  sort={sort} onSort={setSort} selectable selected={sel} onSelect={setSel}
  empty={<EmptyState title="目前沒有待審核的申請" />} />`}>
        <div className="d-row" style={{ marginBottom: 12 }}><Checkbox label="顯示空狀態" checked={empty} onChange={(e) => setEmpty(e.target.checked)} /></div>
        <BulkBar count={t.sel.length} onClear={() => t.setSel([])}><Button size="sm" onClick={() => t.bulk('核准')}>核准 {t.sel.length} 筆</Button><Button size="sm" variant="secondary" onClick={() => t.bulk('退回')}>退回</Button></BulkBar>
        <DataTable caption="待審核申請" columns={t.cols} rows={empty ? [] : SAMPLE} rowKey={(r) => r.id} sort={t.sort} onSort={t.setSort} selectable selected={t.sel} onSelect={t.setSel}
          empty={<EmptyState icon={<IconInbox size={28} />} title="目前沒有待審核的申請" desc="新的申請送出後會出現在這裡。" />} />
      </Demo>
      <H2>屬性</H2>
      <Props rows={[
        ['columns', 'Column<T>[]', '', 'key、header、render、sortValue（有給才可以排序）、align、primary（卡片模式的標題）、actions（操作欄）'],
        ['rows / rowKey', 'T[] / (row) => string', '', '資料與每列的唯一值'],
        ['sort / onSort', 'Sort / (s) => void', '', '排序狀態；再點一次反向、第三次取消'],
        ['selectable / selected / onSelect', 'boolean / string[] / (keys) => void', '', '勾選與全選（全選只選這一頁）'],
        ['empty', 'ReactNode', '', '沒有資料時顯示'],
        ['stack', 'boolean', 'true', '窄螢幕改成卡片'],
      ]} />
      <H2>用法</H2>
      <ul className="d-ul">
        <li>數字靠右、用等寬數字；日期、狀態固定寬度不換行。</li>
        <li>第一欄放「人」或「標題」，粗體；次要資訊（學號）放在同一格下一行。</li>
        <li>勾選後才出現批次操作列，寫出會影響幾筆。</li>
      </ul>
    </Page>
  )
}

function FilterDoc() {
  const [f, setF] = useState({ q: '', type: '事假', status: '' })
  const [page, setPage] = useState(3)
  const chips = [f.type && { key: 'type', label: '假別：' + f.type }, f.status && { key: 'status', label: '狀態：' + f.status }, f.q && { key: 'q', label: '關鍵字：' + f.q }].filter(Boolean) as { key: string; label: string }[]
  return (
    <Page kicker="元件 · FILTER" title="篩選與分頁" lead="篩選條件放在表格上方一列；套用中的條件用標籤列出來，一鍵拿掉。分頁顯示目前是第幾筆到第幾筆、共幾筆。">
      <Demo title="篩選列＋條件標籤＋分頁" code={`<FilterBar actions={<Button variant="secondary">清除</Button>}>
  <Field label="搜尋" grow><TextInput search placeholder="姓名或學號" /></Field>
  <Field label="假別"><Select options={types} placeholder="全部" /></Field>
</FilterBar>
<FilterChips items={chips} onRemove={remove} onClear={clear} />
<Pagination page={3} pageSize={20} total={186} onPage={setPage} />`}>
        <FilterBar actions={<Button variant="secondary" onClick={() => setF({ q: '', type: '', status: '' })}>清除</Button>}>
          <Field label="搜尋" grow><TextInput search placeholder="姓名或學號" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /></Field>
          <Field label="假別"><Select options={['事假', '病假', '公假', '喪假']} placeholder="全部" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} /></Field>
          <Field label="狀態"><Select options={['待審核', '審核中', '已通過', '退回補件']} placeholder="全部" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })} /></Field>
        </FilterBar>
        <FilterChips items={chips} onRemove={(k) => setF({ ...f, [k]: '' })} onClear={() => setF({ q: '', type: '', status: '' })} />
        <Pagination page={page} pageSize={20} total={186} onPage={setPage} />
      </Demo>
    </Page>
  )
}

function TabsDoc() {
  const [t, setT] = useState('todo')
  return (
    <Page kicker="元件 · TABS" title="頁籤" lead="同一份清單的不同狀態用頁籤切換，頁籤上帶數量。可以用左右鍵切換。">
      <Demo title="帶數量的頁籤" code={`<Tabs label="申請狀態" value={tab} onChange={setTab} items={[
  { id: 'todo', label: '待我審核', count: 12, panel: <List /> },
  { id: 'done', label: '已處理', count: 86, panel: <List /> },
]} />`} bg="white">
        <Tabs label="申請狀態" value={t} onChange={setT} items={[
          { id: 'todo', label: '待我審核', count: 12, panel: <p style={{ margin: 0 }}>12 筆申請等你審核，最舊的一筆已經等了 2 天。</p> },
          { id: 'done', label: '已處理', count: 86, panel: <p style={{ margin: 0 }}>本學期你處理過 86 筆。</p> },
          { id: 'all', label: '全部', panel: <p style={{ margin: 0 }}>系上全部的申請。</p> },
        ]} />
      </Demo>
    </Page>
  )
}

function StepperDoc() {
  const [cur, setCur] = useState(1)
  const [ret, setRet] = useState(false)
  return (
    <Page kicker="元件 · STEPPER" title="申請進度" lead="把每一關攤開：已完成打勾、目前這一關有外圈、被退回變紅色並寫出原因在哪。手機上改成直的。">
      <Demo title="切換狀態看看" code={`<Stepper current={1} returned={false} steps={[
  { label: '填寫申請', meta: '${ago(1, '09:12')}' },
  { label: '導師審核', meta: '林老師' },
  { label: '系辦核准', meta: '陳助教' },
  { label: '完成' },
]} />`}>
        <Stepper current={cur} returned={ret} steps={[{ label: '填寫申請', meta: ago(1, '09:12') }, { label: '導師審核', meta: '林老師' }, { label: '系辦核准', meta: '陳助教' }, { label: '完成' }]} />
        <div className="d-row" style={{ marginTop: 20 }}>
          <Button size="sm" variant="secondary" onClick={() => setCur(Math.max(0, cur - 1))}>上一關</Button>
          <Button size="sm" variant="secondary" onClick={() => setCur(Math.min(4, cur + 1))}>下一關</Button>
          <Checkbox label="目前這一關被退回" checked={ret} onChange={(e) => setRet(e.target.checked)} />
        </div>
      </Demo>
    </Page>
  )
}

function TimelineDoc() {
  return (
    <Page kicker="元件 · TIMELINE" title="審核紀錄" lead="誰、什麼時候、做了什麼、說了什麼。退回的意見用紅色底框標出來，還沒輪到的關卡用空心圓。">
      <Demo title="審核紀錄" bg="white" code={`<Timeline items={[
  { kind: 'submit', who: '王小明', role: '學生', action: '送出申請', time: '${ago(1, '09:12')}' },
  { kind: 'return', who: '林老師', role: '導師', action: '退回補件', note: '請補上家長簽名' },
  { kind: 'waiting', who: '系辦', action: '等待審核' },
]} />`}>
        <div style={{ maxWidth: 520 }}>
          <Timeline items={[
            { kind: 'submit', who: '王小明', role: '學生', action: '送出事假申請（2 天）', time: ago(1, '09:12') },
            { kind: 'return', who: '林老師', role: '導師', action: '退回補件', time: ago(1, '13:40'), note: '請補上家長簽名的同意書照片。' },
            { kind: 'submit', who: '王小明', role: '學生', action: '補件後重新送出', time: ago(1, '20:05') },
            { kind: 'approve', who: '林老師', role: '導師', action: '核准', time: ago(0, '08:31') },
            { kind: 'waiting', who: '系辦公室', action: '等待審核（預計 2 個工作天）' },
          ]} />
        </div>
      </Demo>
    </Page>
  )
}

function AlertDoc() {
  const toast = useToast()
  const [show, setShow] = useState(true)
  return (
    <Page kicker="元件 · FEEDBACK" title="提示與通知" lead="會影響使用者決定的訊息放在頁面上（Alert）；操作完成的回饋用右下角的通知（Toast），4 秒後自動消失、可以復原。">
      <Demo title="頁面提示" code={`<Alert tone="warning" title="${DUE} 前送出">期末考週的請假需在 ${DUE} 前送出。</Alert>`}>
        <div className="d-col">
          <Alert tone="info" title="申請說明">事假一學期最多 7 天，超過需由系主任核准。</Alert>
          <Alert tone="success">申請已送出，導師審核後會寄信通知你。</Alert>
          {show && <Alert tone="warning" title={`${DUE} 前送出`} onClose={() => setShow(false)}>期末考週的請假需在 {DUE} 前送出，逾期不受理。</Alert>}
          <Alert tone="danger" title="有 2 個欄位需要修正">請檢查「請假日期」與「證明文件」。</Alert>
        </div>
      </Demo>
      <Demo title="操作通知" code={`const toast = useToast()
toast({ tone: 'success', text: '已核准 3 筆申請', action: { label: '復原', run: undo } })`}>
        <ButtonGroup>
          <Button onClick={() => toast({ tone: 'success', text: '已核准 3 筆申請', action: { label: '復原', run: () => toast({ tone: 'info', text: '已復原' }) } })}>核准 3 筆</Button>
          <Button variant="secondary" onClick={() => toast({ tone: 'danger', text: '網路中斷，申請沒有送出，請再試一次' })}>模擬失敗</Button>
        </ButtonGroup>
      </Demo>
    </Page>
  )
}

function ModalDoc() {
  const [open, setOpen] = useState(false)
  const [conf, setConf] = useState(false)
  const [reason, setReason] = useState('')
  const toast = useToast()
  return (
    <Page kicker="元件 · MODAL" title="對話框" lead="只用在一定要先回答才能繼續的事。退回、刪除這類回不去的動作，確認按鈕寫出動作本身，並說明後果。手機上從底部滑出。">
      <Demo title="退回補件（要填原因）＋刪除確認" code={`<Modal open={open} onClose={close} title="退回補件"
  footer={<><Button variant="secondary">取消</Button><Button variant="danger">確定退回</Button></>}>
  <Field label="退回原因" required><Textarea /></Field>
</Modal>
<ConfirmDialog open danger title="刪除這筆草稿？" confirmLabel="刪除草稿">刪除後無法復原。</ConfirmDialog>`}>
        <ButtonGroup><Button onClick={() => setOpen(true)}>退回補件…</Button><Button variant="danger" onClick={() => setConf(true)}>刪除草稿…</Button></ButtonGroup>
        <Modal open={open} onClose={() => setOpen(false)} title="退回補件"
          footer={<><Button variant="secondary" onClick={() => setOpen(false)}>取消</Button><Button variant="danger" disabled={!reason.trim()} onClick={() => { setOpen(false); setReason(''); toast({ tone: 'success', text: '已退回，學生會收到通知' }) }}>確定退回</Button></>}>
          <p style={{ marginTop: 0 }}>王小明的事假申請會退回給學生，學生補件後重新送出。</p>
          <Field label="退回原因" required help="學生會看到這段文字"><Textarea data-autofocus maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="例如：請補上家長簽名的同意書" /></Field>
        </Modal>
        <ConfirmDialog open={conf} onClose={() => setConf(false)} danger title="刪除這筆草稿？" confirmLabel="刪除草稿" onConfirm={() => { setConf(false); toast({ tone: 'success', text: '草稿已刪除' }) }}>刪除後無法復原，已上傳的附件也會一起刪除。</ConfirmDialog>
      </Demo>
    </Page>
  )
}

function EmptyDoc() {
  return (
    <Page kicker="元件 · EMPTY STATE" title="空狀態" lead="沒有資料不是錯誤。說明為什麼是空的、下一步可以做什麼；篩選後沒結果，給一顆清除篩選的按鈕。">
      <Demo bg="white" title="三種情境">
        <div className="d-tiles d-tiles--3" style={{ gap: 16 }}>
          <Card><EmptyState icon={<IconInbox size={28} />} title="還沒有申請" desc="請假、公假都從這裡申請。" actions={<Button icon={<IconPlus size={16} />}>新增申請</Button>} /></Card>
          <Card><EmptyState icon={<IconInbox size={28} />} title="都處理完了" desc="目前沒有待你審核的申請。" /></Card>
          <Card><EmptyState title="沒有符合條件的申請" desc="試試別的關鍵字，或清除篩選。" actions={<Button variant="secondary">清除篩選</Button>} /></Card>
        </div>
      </Demo>
    </Page>
  )
}

function PageHeadDoc() {
  return (
    <Page kicker="元件 · PAGE HEADER" title="頁首與麵包屑" lead="每一頁都有標題、所在位置與這一頁的主要動作。麵包屑最後一層是目前頁面，不能點。">
      <Demo bg="white" code={`<PageHeader title="請假申請" desc="${TERM}"
  crumbs={[{ label: '首頁', href: '#' }, { label: '學生事務' }, { label: '請假申請' }]}
  actions={<Button icon={<IconPlus />}>新增申請</Button>} />`}>
        <PageHeader title="請假申請" desc={TERM} crumbs={[{ label: '首頁', href: '#/' }, { label: '學生事務', href: '#/' }, { label: '請假申請' }]} actions={<Button icon={<IconPlus size={16} />}>新增申請</Button>} />
        <Breadcrumb items={[{ label: '首頁', href: '#/' }, { label: '審核清單' }]} />
      </Demo>
    </Page>
  )
}

function CardDoc() {
  return (
    <Page kicker="元件 · CARD" title="卡片與數字" lead="首頁儀表板用數字卡：一張卡只說一件事，需要注意的數字（逾期）用警示色，並附一句說明。">
      <Demo title="數字卡" code={`<StatCard label="待我審核" value={12} unit="筆" hint="最舊的一筆等了 2 天" />
<StatCard label="逾期未審" value={3} unit="筆" tone="warn" hint="超過 3 個工作天" />`}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 12 }}>
          <StatCard label="待我審核" value={12} unit="筆" hint="最舊的一筆等了 2 天" />
          <StatCard label="逾期未審" value={3} unit="筆" tone="warn" hint="超過 3 個工作天" />
          <StatCard label="本月已處理" value={86} unit="筆" hint="比上月多 12 筆" />
        </div>
      </Demo>
      <Demo title="內容卡片" bg="white">
        <Card title="申請內容" actions={<StatusTag status="pending" label="待導師審核" size="sm" />} footer={<span className="d-note">最後更新 {ago(1, '09:12')}</span>}>
          <p style={{ margin: 0 }}>事假 2 天：{withDay(DAYS.personal2.from)}～ {withDay(DAYS.personal2.to)}</p>
        </Card>
      </Demo>
    </Page>
  )
}

export const COMPONENTS: CompDoc[] = [
  { slug: 'button', name: '按鈕', en: 'Button', render: () => <ButtonDoc /> },
  { slug: 'field', name: '表單欄位', en: 'Field', render: () => <FieldDoc /> },
  { slug: 'choice', name: '勾選與單選', en: 'Choice', render: () => <ChoiceDoc /> },
  { slug: 'upload', name: '附件上傳', en: 'Upload', render: () => <UploadDoc /> },
  { slug: 'status', name: '狀態標籤', en: 'Status', render: () => <StatusDoc /> },
  { slug: 'table', name: '資料表格', en: 'Table', render: () => <TableDoc /> },
  { slug: 'filter', name: '篩選與分頁', en: 'Filter', render: () => <FilterDoc /> },
  { slug: 'tabs', name: '頁籤', en: 'Tabs', render: () => <TabsDoc /> },
  { slug: 'stepper', name: '申請進度', en: 'Stepper', render: () => <StepperDoc /> },
  { slug: 'timeline', name: '審核紀錄', en: 'Timeline', render: () => <TimelineDoc /> },
  { slug: 'feedback', name: '提示與通知', en: 'Alert', render: () => <AlertDoc /> },
  { slug: 'modal', name: '對話框', en: 'Modal', render: () => <ModalDoc /> },
  { slug: 'empty', name: '空狀態', en: 'Empty', render: () => <EmptyDoc /> },
  { slug: 'pagehead', name: '頁首與麵包屑', en: 'Header', render: () => <PageHeadDoc /> },
  { slug: 'card', name: '卡片與數字', en: 'Card', render: () => <CardDoc /> },
]
void P; void IconSend
