// 企劃書 PDF：node build.cjs mist <畫面資料夾> → proposals/mist-proposal.pdf
// 履歷附件要小一點的檔案：後面再加輸出路徑和縮小比例，例如 … ~/霧林帶-企劃書.pdf 0.7
// 文字在 <代號>.cjs，樣式在 style.css。改完重跑，會順便檢查每一頁有沒有字超出去
const { chromium } = require('playwright')
const { execFileSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const [slug = 'mist', shots, target, ratio = 1] = process.argv.slice(2)
const doc = require(`./${slug}.cjs`)
const root = path.join(__dirname, '../..')
const work = fs.mkdtempSync(path.join(require('os').tmpdir(), 'proposal-'))

// 畫面先縮到印得清楚的大小，PDF 才不會太大
const image = (name, full) => {
  const width = Math.round(full * ratio)
  const file = [shots && path.join(shots, name + '.png'), path.join(root, 'cases/arch', name + '.webp')].find(
    (f) => f && fs.existsSync(f),
  )
  if (!file) throw Error('找不到畫面 ' + name)
  const out = path.join(work, `${name}-${width}.jpg`)
  if (!fs.existsSync(out)) {
    execFileSync('python3', [
      '-c',
      `from PIL import Image
i = Image.open(${JSON.stringify(file)}).convert('RGB')
w = min(${width}, i.width)
i.resize((w, round(i.height * w / i.width)), Image.LANCZOS).save(${JSON.stringify(out)}, quality=84, optimize=True)`,
    ])
  }
  return 'data:image/jpeg;base64,' + fs.readFileSync(out).toString('base64')
}

const font = (file) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, file)).toString('base64')

;(async () => {
  const pages = doc.pages({ image })
  const css = fs
    .readFileSync(path.join(__dirname, 'style.css'), 'utf8')
    .replace(/url\((jaw\.woff2)\)/g, (_, f) => `url(${font(f)})`)
  const html = `<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><title>${doc.title}</title><style>${css}</style><body>${pages
    .map((p, i) =>
      p.cover
        ? `<section class="page cover">${p.body}</section>`
        : `<section class="page"><header><div><h1>${p.h}</h1><small>${p.en}</small></div><b class="logo">${doc.name}</b></header><main>${p.body}</main><footer><span>${doc.foot}</span><span>${String(i + 1).padStart(2, '0')}</span></footer></section>`,
    )
    .join('')}</body></html>`

  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } })
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  const bad = await page.evaluate(() =>
    [...document.querySelectorAll('.page')].flatMap((s, i) => {
      const m = s.querySelector('main') || s
      const over = m.scrollHeight - m.clientHeight
      const free =
        m.clientHeight -
        Math.max(...[...m.children].map((c) => c.getBoundingClientRect().bottom - m.getBoundingClientRect().top))
      const wide = [...m.querySelectorAll('*')].filter(
        (e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth && !e.closest('svg'),
      ).length
      return [`第 ${i + 1} 頁 ${over > 1 ? '超出 ' + over : ''} ${wide ? '太寬 ' + wide : ''} 剩 ${Math.round(free)}`]
    }),
  )
  console.log(bad.join('\n'))
  const out = target || path.join(root, `proposals/${slug}-proposal.pdf`)
  await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true })
  await browser.close()
  fs.rmSync(work, { recursive: true })
  console.log(out, Math.round(fs.statSync(out).size / 1024) + ' KB', pages.length + ' 頁')
})()
