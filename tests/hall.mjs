// 3D 展示廳：每一站的說明卡不能蓋到畫作、名牌、展台；走進去頁首要收起來，也要叫得出來
import { check, openPage, run, SIZES } from './browser.mjs'

// 用每一站的鏡頭位置直接算畫面座標，不用等動畫
const stationProblems = () => {
  const hall = window.__h3d
  const view = hall.view.getBoundingClientRect()
  const problems = []
  hall.stations.forEach((station, i) => {
    if (i === 0) return
    const cam = hall.cam.clone()
    cam.position.copy(station.pos)
    cam.lookAt(station.look)
    cam.updateMatrixWorld(true)
    const box = (points) => {
      const at = points.map(([x, y, z]) => station.pos.clone().set(x, y, z).project(cam))
      const xs = at.map((p) => ((p.x + 1) / 2) * view.width)
      const ys = at.map((p) => ((1 - p.y) / 2) * view.height)
      return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }
    }
    // 台座的下半截被說明卡擋住沒關係，螢幕（1 公尺以上）要看得到
    const area = (dx, y0, y1, toPoint) => box([-dx, dx].flatMap((d) => [y0, y1].map((y) => toPoint(d, y))))

    const copy = hall.$card.cloneNode(true)
    copy.style.cssText = 'visibility:hidden;transition:none;transform:none'
    hall.fillCard(copy, station)
    hall.view.append(copy)
    const r = copy.getBoundingClientRect()
    copy.remove()
    const card = { left: r.left, right: r.right, top: r.top - view.top, bottom: r.bottom - view.top }
    const covers = (a) => a.right > card.left && a.left < card.right && a.bottom > card.top && a.top < card.bottom

    const map = hall.$map.getBoundingClientRect()
    if (map.right > r.left && map.left < r.right && map.bottom > r.top && map.top < r.bottom)
      problems.push(`${station.title}：右邊的導覽疊到說明卡`)

    const things = {}
    if (station.kind === 'case') {
      const { x, z } = station.art
      const dir = station.side < 0 ? -1 : 1
      const half = hall.paintSize(station)[0] / 2 + 0.145
      things.畫作 = area(half, 1.06, 2.44, (d, y) => [x, y, z + d])
      things.名牌 = area(0.2, 1.17, 1.67, (d, y) => [x, y, z - dir * (half + 0.36) + d])
      things.展台 = area(0.35, 1, 1.75, (d, y) => [x - station.side * 0.62, y, z + dir * (half + 0.48) + d])
    } else things.畫作 = area(1.8, 0.82, 2.98, (d, y) => [d, y, station.look.z])

    for (const [name, a] of Object.entries(things)) if (covers(a)) problems.push(`${station.title}：說明卡蓋到${name}`)
    const art = things.畫作
    if (art.top < 0 || art.left < 0 || art.right > view.width) problems.push(`${station.title}：畫作超出畫面`)
  })
  return problems
}

run(async ({ browser, site }) => {
  for (const size of SIZES) {
    const at = `${size.width}×${size.height}`
    const phone = size.width <= 900
    const page = await openPage(browser, site, size)
    await page.goto(site + '?h3ddebug#/')
    await page.waitForFunction(() => window.__h3d?.stationU, null, { timeout: 60_000 })
    await page.waitForTimeout(3000)
    const problems = await page.evaluate(stationProblems)
    check(`${at} 每一站都沒有蓋到`, !problems.length, problems.join('；'))

    // 沒有顯示卡的測試機動畫很慢，等到變成想要的樣子，最多 10 秒
    const header = (shown) =>
      page
        .waitForFunction(
          (shown) => {
            const el = document.querySelector('.hd')
            const seen = getComputedStyle(el).visibility === 'visible' && el.getBoundingClientRect().bottom > 0
            return seen === shown
          },
          shown,
          { timeout: 10_000 },
        )
        .then(
          () => true,
          () => false,
        )
    check(`${at} 大門口看得到頁首`, await header(true))
    await page.evaluate(() => scrollTo({ top: innerHeight * 1.5, behavior: 'instant' }))
    await page.waitForFunction(() => document.documentElement.classList.contains('h3d-in'), null, { timeout: 30_000 })
    check(`${at} 走進去頁首收起來`, await header(false))
    await page.locator('.h3d-menu').dispatchEvent('click')
    check(`${at} 按選單叫得出頁首`, await header(true))
    if (phone) check(`${at} 選單直接打開`, await page.locator('.mnav').isVisible())

    // 走到作品前面，點進去要接到案例頁
    if (phone) await page.locator('.scrim').dispatchEvent('click')
    await page.evaluate(() => window.__h3d.enter(window.__h3d.hits[0]))
    await page.waitForSelector('.cp .case-art', { timeout: 30_000 })
    await page.waitForFunction(() => !document.querySelector('.h3d-xart'), null, { timeout: 15_000 })
    check(`${at} 走進作品後在案例頁最上面`, (await page.evaluate(() => scrollY)) < 5)

    // 從案例頁直接跳到實績：「展廳開燈中」不能浮在上面
    await page.goto(site + '#/#record')
    await page
      .waitForFunction(() => Math.abs(document.getElementById('record')?.getBoundingClientRect().top - 70) < 10, null, {
        timeout: 15_000,
      })
      .catch(() => check(`${at} 停在實績`, false))
    const floating = await page.$$eval('.h3d-loading, .hall-loading', (els) =>
      els.map((el) => el.getBoundingClientRect()).some((r) => r.width && r.bottom > 0 && r.top < innerHeight),
    )
    check(`${at} 載入字樣不會浮在別的區塊`, !floating)
    await page.context().close()
    console.log(at, '看完')
  }
})
