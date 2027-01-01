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

/** 牆上的名牌、畫作、展台：站在每件作品前，不能被畫面上的按鈕和說明卡蓋到，名牌的字要看得清楚 */
const hidden = () => {
  const hall = window.__h3d
  const V = hall.view.getBoundingClientRect()
  const cam = hall.cam.clone()
  const out = new Set()
  /** 一塊東西在畫面上的範圍 */
  const box = (mesh) => {
    mesh.geometry.computeBoundingBox()
    const { min, max } = mesh.geometry.boundingBox
    const xs = [],
      ys = []
    for (const x of [min.x, max.x])
      for (const y of [min.y, max.y]) {
        const p = cam.position.clone().set(x, y, max.z).applyMatrix4(mesh.matrixWorld).project(cam)
        xs.push(((p.x + 1) / 2) * V.width)
        ys.push(((1 - p.y) / 2) * V.height)
      }
    return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }
  }
  hall.scene.updateMatrixWorld(true)
  for (const st of hall.stations.filter((s) => s.kind === 'case')) {
    cam.position.copy(st.pos)
    cam.lookAt(st.look)
    cam.updateMatrixWorld(true)
    hall.fillCard(hall.$card, st)
    const { mesh, plan } = hall.labels.find((l) => l.item.n === st.n)
    const things = [['畫作', box(mesh.parent.children[0])]]
    if (plan) {
      const b = box(mesh)
      things.push(['名牌', b])
      const scale = (b.right - b.left) / plan.w
      if (plan.size.title * scale < 14) out.add(`${st.title}：名牌的字只有 ${(plan.size.title * scale).toFixed(1)}px`)
    }
    const c = hall.$card.cloneNode(true)
    c.style.cssText = 'visibility:hidden;transition:none;transform:none'
    hall.view.append(c)
    const ui = [
      ['說明卡', c],
      ['選單', hall.view.querySelector('.h3d-menu')],
      ...[...hall.$map.children].map((el) => ['導覽點', el.firstElementChild]),
      ...[...hall.view.querySelectorAll('.h3d-ctrl button')].map((el) => ['按鈕', el]),
    ].map(([name, el]) => [name, el.getBoundingClientRect()])
    c.remove()
    for (const [a, r] of things) {
      if (r.left < 4 || r.right > V.width - 4 || r.top < 4) out.add(`${st.title}：${a}超出畫面`)
      for (const [b, q] of ui)
        if (
          q.width &&
          r.left < q.right - V.left &&
          r.right > q.left - V.left &&
          r.top < q.bottom - V.top &&
          r.bottom > q.top - V.top
        )
          out.add(`${st.title}：${a}被${b}蓋到`)
    }
  }
  return [
    [...out],
    hall.labels.filter((l) => l.plan).length,
    hall.labels.filter((l) => l.plan?.rows.some((row) => row.t === 'text')).length,
  ]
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
      const [cover, hung, full] = await page.evaluate(hidden)
      check(`${width}×${height} 展品沒有被蓋到、名牌看得清楚`, !cover.length, cover.join('；'))
      if (width >= 1024) check(`${width}×${height} 每件作品都有名牌`, hung === 10, `只有 ${hung} 塊`)
      if (width >= 1280 && height >= 577)
        check(`${width}×${height} 名牌都寫得下「我負責」`, full === 10, `只有 ${full} 塊`)
    }
    await page.context().close()
    console.log(touch ? '手機、平板看完' : '電腦看完')
  }
})
