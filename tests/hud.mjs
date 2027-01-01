// 展廳畫面上的按鈕、導覽點、說明卡、提示：每一站、每一種螢幕都不能互相疊到，也不能超出畫面
import { check, openPage, run } from './browser.mjs'

const DESK = [
  [1024, 600], [1024, 690], [1093, 500], [1280, 577], [1280, 600], [1280, 650], [1280, 720], [1366, 625], [1366, 657],
  [1440, 700], [1440, 810], [1536, 695], [1536, 730], [1707, 800], [1920, 940], [2560, 1300], [900, 700], [800, 600],
] // prettier-ignore
const TOUCH = [
  [320, 568], [360, 560], [360, 640], [375, 553], [375, 667], [390, 664], [390, 780], [412, 915], [430, 800],
  [568, 320], [667, 331], [667, 375], [740, 360], [844, 340], [844, 390], [932, 430],
  [600, 960], [768, 954], [768, 1024], [820, 1106], [834, 1112], [1024, 690], [1024, 768], [1112, 760], [1180, 746], [1366, 950],
] // prettier-ignore

/** 一站一站擺好再量，不用等動畫。回傳疊到的組合 */
const problems = () => {
  const hall = window.__h3d
  const view = hall.view
  const V = view.getBoundingClientRect()
  const out = new Set()
  const q = (s) => [...view.querySelectorAll(s)]
  const seen = (el) => {
    const c = getComputedStyle(el)
    const r = el.getBoundingClientRect()
    return c.visibility === 'visible' && c.display !== 'none' && r.width > 0 && r.height > 0
  }
  const was = view.className
  for (const mode of ['tour', 'hint', 'free']) {
    view.classList.toggle('free', mode === 'free')
    view.classList.toggle('hint', mode === 'hint')
    hall.stations.forEach((station, i) => {
      if (i && mode === 'hint') return
      hall.fillCard(hall.$card, station)
      hall.$card.classList.toggle('on', i > 0)
      hall.$map.querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k === i))
      const marks = [...hall.$map.children].map((el) => el.firstElementChild).filter(seen)
      const label = hall.$map.querySelector('button.on span')
      const list = [
        ...(i ? [['說明卡', hall.$card]] : []),
        ...q('.h3d-ctrl button').map((el) => ['按鈕「' + el.innerText.trim().slice(0, 4) + '」', el]),
        ...(i ? [['選單', view.querySelector('.h3d-menu')]] : []),
        ...(mode === 'tour' ? [] : [['提示', view.querySelector('.h3d-help')]]),
        ...q('.h3d-joy').map((el) => ['搖桿', el]),
        ['導覽標籤', label],
        ...marks.map((el) => ['導覽點', el]),
      ].filter(([, el]) => el && seen(el) && !(el === label && getComputedStyle(el).opacity === '0'))
      const boxes = list.map(([name, el]) => [name, el.getBoundingClientRect(), el])
      boxes.forEach(([a, r, ea], m) => {
        if (r.left < V.left - 0.5 || r.right > V.right + 0.5 || r.top < V.top - 0.5 || r.bottom > V.bottom + 0.5)
          out.add(`${mode} ${a}超出畫面`)
        for (const [b, s, eb] of boxes.slice(m + 1)) {
          if (ea.parentElement === eb.parentElement && a === '導覽標籤') continue
          const pad = a === '導覽點' && b === '導覽點' ? 0 : -3 // 至少隔 3px
          if (r.right + 0 > s.left + pad && r.left + pad < s.right && r.bottom > s.top + pad && r.top + pad < s.bottom)
            out.add(`${mode} ${a}疊到${b}`)
        }
      })
    })
  }
  view.className = was
  return [...out]
}

run(async ({ browser, site }) => {
  for (const [sizes, touch] of [
    [DESK, false],
    [TOUCH, true],
  ]) {
    const [width, height] = sizes[0]
    const page = await openPage(browser, site, { width, height }, { hasTouch: touch, isMobile: touch })
    await page.goto(site + '?h3ddebug#/')
    await page.waitForFunction(() => window.__h3d?.stationU, null, { timeout: 60_000 })
    await page.addStyleTag({ content: '*{transition:none!important;animation:none!important}html{--in:1}' })
    await page.evaluate(() => scrollTo({ top: innerHeight * 1.5, behavior: 'instant' }))
    await page.waitForFunction(() => document.documentElement.classList.contains('h3d-in'), null, { timeout: 30_000 })
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(400)
      const bad = await page.evaluate(problems)
      check(`${width}×${height}${touch ? ' 觸控' : ''} 展廳的按鈕和導覽沒有疊到`, !bad.length, bad.join('；'))
    }
    await page.context().close()
    console.log(touch ? '手機、平板看完' : '電腦看完')
  }
})
