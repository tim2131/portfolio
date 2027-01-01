import { chromium } from 'playwright'
import { preview } from 'vite'

export const SIZES = [
  { width: 1440, height: 810 },
  { width: 1024, height: 768 },
  { width: 834, height: 1112 },
  { width: 390, height: 780 },
  { width: 360, height: 640 },
  { width: 375, height: 553 }, // 小手機扣掉瀏覽器的網址列
]
let bad = 0
export function check(name, passed, detail = '') {
  if (!passed) bad++
  if (!passed || process.env.VERBOSE) console.log(passed ? '  好' : '  壞', name, passed ? '' : detail)
}

/**
 * 用編譯好的網站開瀏覽器，跑完自動關掉。有任何一項不對，指令就會失敗。
 * webgl: false 是給不看 3D 的測試用：測試機沒有顯示卡，3D 會把整頁卡住，等到逾時
 */
export async function run(test, { webgl = true } = {}) {
  const server = process.env.SITE ? null : await preview({ root: '.', build: { outDir: '.' }, preview: { port: 0 } })
  const site = process.env.SITE ?? `http://localhost:${server.httpServer.address().port}/`
  const browser = await chromium.launch({
    args: webgl ? ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] : ['--disable-3d-apis'],
  })
  try {
    await test({ browser, site })
  } finally {
    await browser.close()
    server?.httpServer.close()
  }
  console.log(bad ? `${bad} 項不對` : '全部對')
  process.exit(bad ? 1 : 0)
}

/** 開一頁，程式錯誤和找不到的檔案都算失敗 */
export async function openPage(browser, site, size, options = {}) {
  const touch = size.width <= 900
  const context = await browser.newContext({ viewport: size, hasTouch: touch, isMobile: touch, ...options })
  const page = await context.newPage()
  await page.route(
    (url) => !url.href.startsWith(site),
    (route) => route.abort(),
  )
  page.on('pageerror', (error) => check(`${size.width} 程式錯誤`, false, error.message))
  page.on('response', (r) => r.status() >= 400 && check(`${size.width} 找不到檔案`, false, r.url()))
  return page
}
