// Vercel 的函式第一次呼叫約需 1 秒。首頁載完後先叫醒，點進作品時就是熱的
const APIS = [
  'https://camp5-remake.vercel.app',
  'https://tim-english-workbook.vercel.app',
  'https://tim2131-smart-scheduling.vercel.app',
]
const warmUp = () =>
  APIS.forEach((url) => fetch(url + '/api/health', { mode: 'no-cors', cache: 'no-store' }).catch(() => {}))

addEventListener('load', () => setTimeout(warmUp, 1500))
