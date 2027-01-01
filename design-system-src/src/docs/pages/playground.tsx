import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Alert, Button, ButtonGroup, Card, Checkbox, ConfirmDialog, DataTable, DescriptionList, EmptyState, Field, FileUpload, FilterBar, IconInbox, IconPlus,
  Modal, PageHeader, RadioGroup, Segmented, Select, StatCard, StatusTag, Stepper, Tabs, TextInput, Textarea, Timeline, BulkBar, useToast,
  type Column, type LogItem, type Sort, type Status, type UploadItem,
} from '../../lib'
import { ago, DAYS } from '../sample'

/* ───────── 示範資料（全部虛構）───────── */
export type Role = 'student' | 'tutor' | 'office'
export const ROLE_NAME: Record<Role, string> = { student: '學生', tutor: '導師', office: '系辦' }
const ME = { name: '王小明', sid: 'B11203045', cls: '資管二甲' }
const TUTOR = '林老師', OFFICE = '陳助教'
export type Leave = {
  id: string; name: string; sid: string; cls: string; type: string; from: string; to: string; days: number; reason: string; files: UploadItem[]
  status: Status; stage: 0 | 1 | 2 | 3; note?: string; log: LogItem[]; updated: string
}
const L = (o: Partial<Leave> & Pick<Leave, 'id' | 'name' | 'type' | 'from' | 'to' | 'days' | 'status' | 'stage'>): Leave =>
  ({ sid: ME.sid, cls: '資管二甲', reason: '', files: [], log: [], updated: o.from, ...o })
const SEED = (): Leave[] => [
  L({ id: 'A1203', name: ME.name, sid: ME.sid, type: '事假', ...DAYS.personal2, status: 'pending', stage: 1, reason: '家中有事需返鄉處理。', files: [{ name: '家長同意書.jpg', size: 286000 }],
    log: [{ kind: 'submit', who: ME.name, role: '學生', action: '送出事假申請（2 天）', time: ago(1, '09:12') }, { kind: 'waiting', who: TUTOR, role: '導師', action: '等待審核' }], updated: ago(1, '09:12') }),
  L({ id: 'A1185', name: ME.name, sid: ME.sid, type: '病假', ...DAYS.on(11), status: 'approved', stage: 3, reason: '感冒發燒就醫。', files: [{ name: '就醫收據.pdf', size: 154000 }],
    log: [{ kind: 'submit', who: ME.name, role: '學生', action: '送出病假申請（1 天）', time: ago(11, '07:40') }, { kind: 'approve', who: TUTOR, role: '導師', action: '核准', time: ago(11, '10:05') }, { kind: 'approve', who: OFFICE, role: '系辦', action: '核准', time: ago(10, '14:20') }], updated: ago(10, '14:20') }),
  L({ id: 'A1205', name: '張家瑋', sid: 'B11203063', type: '喪假', ...DAYS.funeral5, status: 'pending', stage: 1, reason: '祖父過世，返鄉參加告別式。', files: [{ name: '訃聞.pdf', size: 320000 }],
    log: [{ kind: 'submit', who: '張家瑋', role: '學生', action: '送出喪假申請（5 天）', time: ago(0, '11:02') }], updated: ago(0, '11:02') }),
  L({ id: 'A1206', name: '吳佩珊', sid: 'B11203038', type: '病假', ...DAYS.on(0), status: 'pending', stage: 1, reason: '腸胃炎就醫。', files: [],
    log: [{ kind: 'submit', who: '吳佩珊', role: '學生', action: '送出病假申請（1 天）', time: ago(0, '08:15') }], updated: ago(0, '08:15') }),
  L({ id: 'A1198', name: '陳怡君', sid: 'B11203012', type: '病假', ...DAYS.on(1), status: 'reviewing', stage: 2, reason: '看診。', files: [{ name: '診斷證明.pdf', size: 210000 }],
    log: [{ kind: 'submit', who: '陳怡君', role: '學生', action: '送出病假申請（1 天）', time: ago(2, '21:30') }, { kind: 'approve', who: TUTOR, role: '導師', action: '核准', time: ago(1, '08:40') }], updated: ago(1, '08:40') }),
  L({ id: 'A1191', name: '林志豪', sid: 'B11203077', type: '公假', ...DAYS.official3, status: 'returned', stage: 1, reason: '代表學校參加全國大專程式競賽。', files: [], note: '請附上比賽主辦單位的參賽證明。',
    log: [{ kind: 'submit', who: '林志豪', role: '學生', action: '送出公假申請（3 天）', time: ago(1, '16:20', DAYS.official3.from) }, { kind: 'return', who: TUTOR, role: '導師', action: '退回補件', time: ago(0, '09:05', DAYS.official3.from), note: '請附上比賽主辦單位的參賽證明。' }], updated: ago(0, '09:05', DAYS.official3.from) }),
  L({ id: 'A1187', name: '黃雅婷', sid: 'B11203021', type: '事假', ...DAYS.on(5), status: 'approved', stage: 3, reason: '辦理證件。',
    log: [{ kind: 'submit', who: '黃雅婷', role: '學生', action: '送出事假申請（1 天）', time: ago(7, '12:00') }, { kind: 'approve', who: TUTOR, role: '導師', action: '核准', time: ago(7, '15:10') }, { kind: 'approve', who: OFFICE, role: '系辦', action: '核准', time: ago(6, '10:30') }], updated: ago(6, '10:30') }),
]
const KEY = 'eds-demo-leave-v3', KEEP = 14 * 864e5
let born = Date.now()
/** 自己改過的資料留兩個星期，之後換回新的示範資料，日期才不會過期 */
function load(): Leave[] {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (s && Date.now() - s.at < KEEP) { born = s.at; return s.rows }
  } catch { /* 無法讀取就用示範資料 */ }
  born = Date.now()
  return SEED()
}
function save(rows: Leave[]) { try { localStorage.setItem(KEY, JSON.stringify({ at: born, rows })) } catch { /* 忽略 */ } }
const now = () => { const d = new Date(); const p = (n: number) => String(n).padStart(2, '0'); return `${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}` }
const STEPS = [{ label: '填寫申請' }, { label: '導師審核', meta: TUTOR }, { label: '系辦核准', meta: OFFICE }, { label: '完成' }]
export const tagLabel = (l: Leave) => l.status === 'pending' ? '待導師審核' : l.status === 'reviewing' ? '待系辦審核' : undefined
const dayDiff = (a: string, b: string) => { const x = new Date(a.replace(/\//g, '-')), y = new Date(b.replace(/\//g, '-')); return Math.round((+y - +x) / 864e5) + 1 }
const isoToSlash = (s: string) => s.replace(/-/g, '/'); const slashToIso = (s: string) => s.replace(/\//g, '-')

/* ───────── 申請表單（模式頁也用這個）───────── */
export function ApplyForm({ initial, onSubmit, onCancel }: { initial?: Leave; onSubmit: (d: Pick<Leave, 'type' | 'from' | 'to' | 'days' | 'reason' | 'files'>) => void; onCancel?: () => void }) {
  const [type, setType] = useState(initial?.type ?? '')
  const [from, setFrom] = useState(initial ? slashToIso(initial.from) : '')
  const [to, setTo] = useState(initial ? slashToIso(initial.to) : '')
  const [reason, setReason] = useState(initial?.reason ?? '')
  const [files, setFiles] = useState<UploadItem[]>(initial?.files ?? [])
  const [agree, setAgree] = useState(false)
  const [tried, setTried] = useState(false)
  const [review, setReview] = useState(false)
  const days = from && to ? dayDiff(from, to) : 0
  const needProof = type === '病假' && days >= 3 || type === '公假' || type === '喪假'
  const err = {
    type: !type ? '請選擇假別' : '',
    date: !from || !to ? '請選擇開始與結束日期' : days < 1 ? '結束日期不能早於開始日期' : days > 14 ? '一次最多申請 14 天，超過請分開申請' : '',
    reason: reason.trim().length < 4 ? '請寫出請假事由（至少 4 個字），導師才能判斷' : '',
    files: needProof && !files.length ? `${type}需要附證明文件` : '',
    agree: !agree ? '請勾選確認' : '',
  }
  const bad = Object.values(err).filter(Boolean)
  const show = (k: keyof typeof err) => (tried ? err[k] : '')
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); setTried(true); if (!bad.length) setReview(true) }}>
      {tried && bad.length > 0 && <div style={{ marginBottom: 16 }}><Alert tone="danger" title={`有 ${bad.length} 個地方需要修正`}>{bad.join('、')}</Alert></div>}
      <div className="d-col" style={{ gap: 20 }}>
        <RadioGroup legend="假別" name="type" value={type as '事假'} onChange={(v) => setType(v)} options={[{ value: '事假', label: '事假' }, { value: '病假', label: '病假', hint: '3 天以上附診斷證明' }, { value: '公假', label: '公假', hint: '附活動或比賽證明' }, { value: '喪假', label: '喪假', hint: '附訃聞' }]} />
        {show('type') && <p className="eds-field__error" style={{ marginTop: -12 }}>{err.type}</p>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 16 }}>
          <Field label="開始日期" required error={show('date')}><TextInput type="date" value={from} onChange={(e) => { setFrom(e.target.value); if (!to) setTo(e.target.value) }} /></Field>
          <Field label="結束日期" required help={days > 0 ? `共 ${days} 天` : '同一天請假選同一天'}><TextInput type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></Field>
        </div>
        <Field label="請假事由" required error={show('reason')}><Textarea maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="例如：家中有事需返鄉處理" /></Field>
        <Field label="證明文件" required={needProof} optional={!needProof} error={show('files')} help={needProof ? undefined : '事假可以不附'}><FileUpload files={files} onChange={setFiles} /></Field>
        <div><Checkbox label="我確認以上資料正確，送出後由導師、系辦依序審核" checked={agree} onChange={(e) => setAgree(e.target.checked)} />{show('agree') && <p className="eds-field__error">{err.agree}</p>}</div>
        <ButtonGroup style={{ justifyContent: 'flex-end' }}>{onCancel && <Button variant="secondary" onClick={onCancel}>取消</Button>}<Button type="submit">檢查並送出</Button></ButtonGroup>
      </div>
      <Modal open={review} onClose={() => setReview(false)} title="確認申請內容"
        footer={<><Button variant="secondary" onClick={() => setReview(false)}>返回修改</Button><Button data-autofocus onClick={() => { setReview(false); onSubmit({ type, from: isoToSlash(from), to: isoToSlash(to), days, reason: reason.trim(), files }) }}>送出申請</Button></>}>
        <p style={{ marginTop: 0, color: 'var(--eds-n-600)', fontSize: 14 }}>送出後會先交給 {TUTOR} 審核，通過後再由系辦 {OFFICE} 核准。</p>
        <DescriptionList items={[['假別', type], ['日期', `${isoToSlash(from)} ～ ${isoToSlash(to)}（${days} 天）`], ['事由', reason], ['附件', files.length ? files.map((f) => f.name).join('、') : '無']]} />
      </Modal>
    </form>
  )
}

/* ───────── 申請詳情（模式頁也用這個）───────── */
export function LeaveDetail({ l, role, onApprove, onReturn, onWithdraw, onEdit }: { l: Leave; role: Role; onApprove?: () => void; onReturn?: (note: string) => void; onWithdraw?: () => void; onEdit?: () => void }) {
  const [ret, setRet] = useState(false); const [note, setNote] = useState(''); const [wd, setWd] = useState(false)
  const myTurn = (role === 'tutor' && l.stage === 1 && l.status === 'pending') || (role === 'office' && l.stage === 2 && l.status === 'reviewing')
  const log: LogItem[] = [...l.log.filter((x) => x.kind !== 'waiting')]
  if (l.status === 'pending') log.push({ kind: 'waiting', who: TUTOR, role: '導師', action: '等待審核' })
  if (l.status === 'reviewing') log.push({ kind: 'waiting', who: OFFICE, role: '系辦', action: '等待審核（預計 2 個工作天）' })
  return (
    <Card title={`${l.name}・${l.type} ${l.days} 天`} actions={<StatusTag status={l.status} label={tagLabel(l)} />}>
      <div className="d-col" style={{ gap: 20 }}>
        <Stepper steps={STEPS} current={l.status === 'approved' ? 4 : l.stage} returned={l.status === 'returned'} />
        {l.status === 'returned' && <Alert tone="danger" title="退回補件">{l.note}</Alert>}
        {l.status === 'approved' && <Alert tone="success">已核准，假單會同步到出缺勤系統。</Alert>}
        <DescriptionList items={[['申請編號', l.id], ['學號／班級', `${l.sid}　${l.cls}`], ['日期', `${l.from} ～ ${l.to}`], ['事由', l.reason || '—'], ['附件', l.files.length ? l.files.map((f) => f.name).join('、') : '無']]} />
        <div><p style={{ margin: '0 0 12px', fontWeight: 700, fontSize: 14 }}>審核紀錄</p><Timeline items={log} /></div>
        {myTurn && <ButtonGroup style={{ justifyContent: 'flex-end' }}><Button variant="secondary" onClick={() => setRet(true)}>退回補件…</Button><Button onClick={onApprove}>核准</Button></ButtonGroup>}
        {role === 'student' && l.status === 'returned' && <ButtonGroup style={{ justifyContent: 'flex-end' }}><Button onClick={onEdit}>修改後重新送出</Button></ButtonGroup>}
        {role === 'student' && l.status === 'pending' && <ButtonGroup style={{ justifyContent: 'flex-end' }}><Button variant="secondary" onClick={() => setWd(true)}>撤回申請…</Button></ButtonGroup>}
      </div>
      <Modal open={ret} onClose={() => setRet(false)} title="退回補件"
        footer={<><Button variant="secondary" onClick={() => setRet(false)}>取消</Button><Button variant="danger" disabled={!note.trim()} onClick={() => { setRet(false); onReturn?.(note.trim()); setNote('') }}>確定退回</Button></>}>
        <p style={{ marginTop: 0 }}>{l.name}的{l.type}申請會退回給學生，補件後重新送出。</p>
        <Field label="退回原因" required help="學生會看到這段文字"><Textarea data-autofocus maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder="例如：請附上診斷證明" /></Field>
      </Modal>
      <ConfirmDialog open={wd} onClose={() => setWd(false)} danger title="撤回這筆申請？" confirmLabel="撤回申請" onConfirm={() => { setWd(false); onWithdraw?.() }}>撤回後導師就看不到這筆申請；要請假需要重新申請。</ConfirmDialog>
    </Card>
  )
}

/* ───────── 審核清單（模式頁也用這個）───────── */
export function ReviewList({ rows, role, onOpen, onBulk, openId }: { rows: Leave[]; role: Exclude<Role, 'student'>; onOpen: (id: string) => void; onBulk?: (ids: string[]) => void; openId?: string }) {
  const [tab, setTab] = useState('todo'); const [q, setQ] = useState(''); const [type, setType] = useState('')
  const [sort, setSort] = useState<Sort>({ key: 'from', dir: 'asc' }); const [sel, setSel] = useState<string[]>([])
  const mine = (l: Leave) => role === 'tutor' ? l.stage === 1 && l.status === 'pending' : l.stage === 2 && l.status === 'reviewing'
  const todo = rows.filter(mine), done = rows.filter((l) => !mine(l) && l.log.some((x) => x.who === (role === 'tutor' ? TUTOR : OFFICE)))
  const list = (tab === 'todo' ? todo : done).filter((l) => (!q || (l.name + l.sid).includes(q.trim())) && (!type || l.type === type))
  useEffect(() => setSel([]), [tab])
  const cols: Column<Leave>[] = [
    { key: 'name', header: '申請人', primary: true, sortValue: (r) => r.name, render: (r) => <><span className="eds-table__primary">{r.name}</span><span className="eds-table__sub">{r.sid}</span></> },
    { key: 'type', header: '假別', sortValue: (r) => r.days, render: (r) => <><span className="eds-table__primary" style={{ whiteSpace: 'nowrap' }}>{r.type}</span><span className="eds-table__sub" style={{ whiteSpace: 'nowrap' }}>{r.days} 天</span></> },
    { key: 'from', header: '請假日期', sortValue: (r) => r.from, render: (r) => <span style={{ whiteSpace: 'nowrap' }}>{r.days > 1 ? `${r.from.slice(5)}～${r.to.slice(5)}` : r.from.slice(5)}</span> },
    { key: 'status', header: '狀態', render: (r) => <StatusTag status={r.status} label={tagLabel(r)} size="sm" /> },
    { key: 'act', header: '操作', actions: true, render: (r) => <Button size="sm" variant={openId === r.id ? 'primary' : 'secondary'} onClick={() => onOpen(r.id)} aria-label={`查看 ${r.name} 的申請`}>查看</Button> },
  ]
  const table = (
    <>
      <FilterBar>
        <Field label="搜尋" grow><TextInput search placeholder="姓名或學號" value={q} onChange={(e) => setQ(e.target.value)} /></Field>
        <Field label="假別"><Select options={['事假', '病假', '公假', '喪假']} placeholder="全部" value={type} onChange={(e) => setType(e.target.value)} /></Field>
      </FilterBar>
      {tab === 'todo' && <BulkBar count={sel.length} onClear={() => setSel([])}><Button size="sm" onClick={() => { onBulk?.(sel); setSel([]) }}>核准 {sel.length} 筆</Button></BulkBar>}
      <DataTable caption={tab === 'todo' ? '待我審核的申請' : '我處理過的申請'} columns={cols} rows={list} rowKey={(r) => r.id} sort={sort} onSort={setSort}
        selectable={tab === 'todo' && !!onBulk} selected={sel} onSelect={setSel}
        empty={q || type ? <EmptyState title="沒有符合條件的申請" desc="試試別的關鍵字，或清除篩選。" actions={<Button variant="secondary" onClick={() => { setQ(''); setType('') }}>清除篩選</Button>} />
          : <EmptyState icon={<IconInbox size={28} />} title={tab === 'todo' ? '都處理完了' : '還沒有處理過的申請'} desc={tab === 'todo' ? '目前沒有待你審核的申請。' : undefined} />} />
    </>
  )
  return <Tabs label="申請清單" value={tab} onChange={setTab} items={[{ id: 'todo', label: '待我審核', count: todo.length, panel: table }, { id: 'done', label: '已處理', count: done.length, panel: table }]} />
}

/* ───────── 線上試用 ───────── */
export function Playground() {
  const [data, setData] = useState<Leave[]>(load)
  const [role, setRole] = useState<Role>('student')
  const [open, setOpen] = useState<string | null>(null)
  const [form, setForm] = useState<null | { edit?: Leave }>(null)
  const toast = useToast()
  const detailRef = useRef<HTMLDivElement>(null)
  useEffect(() => save(data), [data])
  // 切換身分時先打開一筆，畫面一進來就看得到進度與審核紀錄
  useEffect(() => {
    setForm(null)
    const first = role === 'student' ? data.find((l) => l.sid === ME.sid && l.status !== 'withdrawn')
      : data.filter((l) => role === 'tutor' ? l.stage === 1 && l.status === 'pending' : l.stage === 2 && l.status === 'reviewing').sort((a, b) => (a.from < b.from ? -1 : 1))[0]
    setOpen(first ? first.id : null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role])
  useEffect(() => { document.title = '線上試用：請假審核｜教育機構系統設計規範 EDS' }, [])
  const openOne = (id: string) => { setOpen(id); setForm(null); requestAnimationFrame(() => { if (window.innerWidth < 1366) detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }) }
  const update = (id: string, f: (l: Leave) => Leave) => setData((d) => d.map((l) => (l.id === id ? f(l) : l)))
  const approve = (ids: string[], silent = false) => {
    const before = data
    const who = role === 'tutor' ? TUTOR : OFFICE
    setData((d) => d.map((l) => !ids.includes(l.id) ? l : role === 'tutor'
      ? { ...l, status: 'reviewing', stage: 2, updated: now(), log: [...l.log, { kind: 'approve', who, role: '導師', action: '核准', time: now() }] }
      : { ...l, status: 'approved', stage: 3, updated: now(), log: [...l.log, { kind: 'approve', who, role: '系辦', action: '核准', time: now() }] }))
    if (!silent) toast({ tone: 'success', text: `已核准 ${ids.length} 筆${role === 'tutor' ? '，交給系辦' : ''}`, action: { label: '復原', run: () => setData(before) } })
  }
  const mineCount = (r: Role) => r === 'tutor' ? data.filter((l) => l.stage === 1 && l.status === 'pending').length : r === 'office' ? data.filter((l) => l.stage === 2 && l.status === 'reviewing').length : 0
  const cur = data.find((l) => l.id === open)
  const myRows = data.filter((l) => l.sid === ME.sid && l.status !== 'withdrawn')
  const studentCols: Column<Leave>[] = useMemo(() => [
    { key: 'type', header: '假別', primary: true, render: (r) => <><span className="eds-table__primary">{r.type} {r.days} 天</span><span className="eds-table__sub">{r.id}</span></> },
    { key: 'from', header: '日期', render: (r) => r.days > 1 ? `${r.from}～${r.to.slice(5)}` : r.from },
    { key: 'status', header: '狀態', render: (r) => <StatusTag status={r.status} label={tagLabel(r)} size="sm" /> },
    { key: 'act', header: '操作', actions: true, render: (r) => <Button size="sm" variant={open === r.id ? 'primary' : 'secondary'} onClick={() => openOne(r.id)}>查看</Button> },
  ], [open])
  return (
    <article className="d-page d-page--wide">
      <p className="d-kicker">示範 · PLAYGROUND</p>
      <h1 className="d-h1">線上試用：請假審核</h1>
      <p className="d-lead">在系統上方切換身分，走一次完整流程：學生送出申請 → 導師核准或退回 → 系辦核准。整個畫面都是用這套元件組成的；資料只存在你的瀏覽器，人名與內容皆為虛構。</p>
      <div className="d-app eds" style={{ marginTop: 28 }}>
        <div className="d-app__top">
          <b>學生請假系統</b>
          <Segmented label="切換身分" value={role} onChange={setRole} options={(['student', 'tutor', 'office'] as Role[]).map((r) => ({ value: r, label: <>{ROLE_NAME[r]}{r !== 'student' && mineCount(r) > 0 && <span className="eds-tabs__count" style={{ background: 'var(--eds-warning-bg)', color: 'var(--eds-warning-fg)' }}>{mineCount(r)}</span>}</> }))} />
        </div>
        <div className="d-app__body">
          {role === 'student' ? (
            <>
              <PageHeader title="我的請假" desc={`${ME.name}　${ME.sid}　${ME.cls}`} actions={!form && <Button icon={<IconPlus size={16} />} onClick={() => { setForm({}); setOpen(null) }}>新增申請</Button>} />
              <div className="d-split">
                <div>{form ? (
                  <Card title={form.edit ? `修改申請 ${form.edit.id}` : '新增請假申請'}>
                    {form.edit?.note && <div style={{ marginBottom: 16 }}><Alert tone="danger" title="導師的退回原因">{form.edit.note}</Alert></div>}
                    <ApplyForm initial={form.edit} onCancel={() => setForm(null)} onSubmit={(v) => {
                      if (form.edit) {
                        const id = form.edit.id
                        update(id, (l) => ({ ...l, ...v, status: 'pending', stage: 1, note: undefined, updated: now(), log: [...l.log, { kind: 'submit', who: ME.name, role: '學生', action: '補件後重新送出', time: now() }] }))
                        setForm(null); openOne(id)
                      } else {
                        const id = 'A' + (1207 + data.length)
                        setData((d) => [{ id, name: ME.name, sid: ME.sid, cls: ME.cls, ...v, status: 'pending', stage: 1, updated: now(), log: [{ kind: 'submit', who: ME.name, role: '學生', action: `送出${v.type}申請（${v.days} 天）`, time: now() }] }, ...d])
                        setForm(null); openOne(id)
                      }
                      toast({ tone: 'success', text: `已送出，等待${TUTOR}審核` })
                    }} />
                  </Card>
                ) : (
                  <DataTable caption="我的請假申請" columns={studentCols} rows={myRows} rowKey={(r) => r.id}
                    empty={<EmptyState icon={<IconInbox size={28} />} title="還沒有申請" desc="請假、公假都從這裡申請。" actions={<Button icon={<IconPlus size={16} />} onClick={() => setForm({})}>新增申請</Button>} />} />
                )}</div>
                <div ref={detailRef}>{cur && !form ? (
                  <LeaveDetail l={cur} role="student" onEdit={() => setForm({ edit: cur })}
                    onWithdraw={() => { update(cur.id, (l) => ({ ...l, status: 'withdrawn', updated: now() })); setOpen(null); toast({ tone: 'success', text: '已撤回申請' }) }} />
                ) : !form && <div className="d-help">點一筆申請的「查看」，可以看到進度與審核紀錄。<br />試試看：新增一筆申請，再切換到「導師」審核它。</div>}</div>
              </div>
            </>
          ) : (
            <>
              <PageHeader title={role === 'tutor' ? '導師審核' : '系辦核准'} desc={role === 'tutor' ? `${TUTOR}　資管二甲導師` : `${OFFICE}　資訊管理學系辦公室`} />
              <div className="d-stats-row">
                <StatCard label={role === 'tutor' ? '待我審核' : '待我核准'} value={mineCount(role)} unit="筆" hint={mineCount(role) ? '依請假日期排序，最早的在最上面' : '都處理完了'} />
                <StatCard label="本週請假" value={data.filter((l) => l.status !== 'withdrawn').length} unit="筆" hint="全班合計" />
                <StatCard label="退回待補件" value={data.filter((l) => l.status === 'returned').length} unit="筆" tone={data.some((l) => l.status === 'returned') ? 'warn' : undefined} hint="學生補件後會再回到待審" />
              </div>
              <div className="d-split">
                <div><ReviewList rows={data} role={role} openId={open ?? undefined} onOpen={openOne} onBulk={(ids) => approve(ids)} /></div>
                <div ref={detailRef}>{cur ? (
                  <LeaveDetail l={cur} role={role} onApprove={() => approve([cur.id])}
                    onReturn={(note) => { update(cur.id, (l) => ({ ...l, status: 'returned', stage: 1, note, updated: now(), log: [...l.log, { kind: 'return', who: role === 'tutor' ? TUTOR : OFFICE, role: ROLE_NAME[role], action: '退回補件', time: now(), note }] })); toast({ tone: 'success', text: `已退回，${cur.name}會收到通知` }) }} />
                ) : <div className="d-help">點「查看」打開申請詳情，可以核准或退回；也可以勾選多筆一次核准。</div>}</div>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="d-row" style={{ marginTop: 16, justifyContent: 'space-between' }}>
        <p className="d-note" style={{ margin: 0 }}>示範資料存在這個瀏覽器裡，重新整理也會保留。</p>
        <Button variant="ghost" size="sm" onClick={() => { setData(SEED()); setOpen(null); setForm(null); toast({ tone: 'info', text: '已重設示範資料' }) }}>重設示範資料</Button>
      </div>
    </article>
  )
}
