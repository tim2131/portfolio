// 範例裡的日期都跟著今天走，而且一定落在平日，放多久都不會過期
const W = '日一二三四五六'
const p2 = (n: number) => String(n).padStart(2, '0')
const add = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const weekday = (d: Date) => d.getDay() % 6 !== 0
const slash = (d: Date) => `${d.getFullYear()}/${p2(d.getMonth() + 1)}/${p2(d.getDate())}`
const today = add(new Date(), 0)

/** 往前數第 n 個平日。0 是今天之前最近的一個平日 */
const past = (n: number, from = today) => {
  let d = from
  for (let i = 0; i <= n; i++) do d = add(d, -1); while (!weekday(d))
  return d
}
/** 從 off 天後（負的是之前）開始找，連續 len 天都是平日的那一段 */
const run = (off: number, len: number) => {
  let d = add(today, off)
  while (!Array.from({ length: len }, (_, i) => add(d, i)).every(weekday)) d = add(d, off < 0 ? -1 : 1)
  return d
}
const span = (d: Date, len: number) => ({ from: slash(d), to: slash(add(d, len - 1)), days: len })

/** 2026/12/18 → 12/18（五） */
export const withDay = (s: string) => `${s.slice(5)}（${W[new Date(s).getDay()]}）`
/** 第 n 個平日之前的某個時間：12/16 09:12。給 from 就從那一天往前數 */
export const ago = (n: number, time: string, from?: string) => `${slash(past(n, from ? new Date(from) : today)).slice(5)} ${time}`

/** 請假的起訖：兩天的事假、五天的喪假、三天的公假，其他都是一天 */
export const DAYS = {
  personal2: span(run(1, 2), 2),
  funeral5: span(run(3, 5), 5),
  official3: span(run(-5, 3), 3),
  funeralPast5: span(run(-12, 5), 5),
  on: (n: number) => span(past(n), 1),
}
/** 送出期限：三天後的平日 */
export const DUE = slash(run(3, 1)).slice(5)
/** 現在是哪個學年度的第幾學期：八月開始算新的學年度，二到七月是第 2 學期 */
export const TERM = (() => {
  const m = today.getMonth() + 1
  return `${today.getFullYear() - (m >= 8 ? 1911 : 1912)} 學年度第 ${m >= 2 && m <= 7 ? 2 : 1} 學期`
})()
