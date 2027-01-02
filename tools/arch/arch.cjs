// 案例頁的架構圖：node arch.cjs mist → cases/arch/mist-*.webp（2400 寬）。文字都在 mist.cjs，改完重跑就好
// 禾川、澄遠、霧林帶的圖全部在這裡；zhuzhan、eds 只有後來補的角色，其他張在 Figma「架構圖」頁
/* global FLOW, TASK -- 在瀏覽器裡畫圖時才有 */
const { chromium } = require('playwright'),
  path = require('path'),
  { execFileSync } = require('child_process'),
  D = require('./' + (process.argv[2] || 'mist') + '.cjs'),
  T = D.theme,
  OUT = path.join(__dirname, '../../cases/arch/')
const E = (s) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
const CSS = `*{box-sizing:border-box;margin:0}body{width:1200px;background:${T.bg};color:${T.ink};font:14px/1.5 "Noto Sans CJK TC","Noto Sans TC",sans-serif;position:relative}
header{background:${T.dark};color:#fff;padding:16px 40px 0;height:92px;border-bottom:4px solid ${T.bar ?? T.key};position:relative}header h1{font-size:25px;line-height:1.3;letter-spacing:.02em}header h1 span{margin-left:22px}header p{font-size:12.5px;color:#d9d2c8;letter-spacing:.06em;margin-top:6px}.who{position:absolute;right:40px;top:22px;background:#fff;color:${T.ink};border-radius:4px;padding:5px 32px;text-align:center;font-weight:700;font-size:17px;line-height:1.35}.who small{display:block;font-weight:400;font-size:11px;letter-spacing:.08em;color:${T.sub}}
.mono{font-family:"DejaVu Sans Mono",monospace;letter-spacing:.06em}main{padding:24px 40px 26px;position:relative}.card{background:#fff;border:1px solid ${T.line};border-radius:${T.r ?? 5}px;box-shadow:0 1px 2px #0001;padding:9px 12px;position:relative}.card b{display:block;font-size:14.5px;line-height:1.5}.card small{display:block;color:${T.sub};font-size:12px;line-height:1.55}.key{border:2px solid ${T.key};border-left-width:5px;padding:8px 11px 8px 8px}.sys{border:1.5px dashed ${T.sys};background:${T.sysbg}}
.n{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:${T.key};color:#fff;font:700 11.5px/1 "DejaVu Sans Mono",monospace;flex:none}.sys .n{background:${T.sys}}.q{width:15px;height:15px;border-radius:0;rotate:45deg;margin:2px}.q i{rotate:-45deg;font-style:normal}
.col h3{background:${T.head};color:#fff;border-bottom:3px solid ${T.gold};border-radius:4px 4px 0 0;padding:8px 14px;font-size:16.5px;line-height:1.4;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;height:62px}.col h3 em{font:12px/1 sans-serif;color:#e0d9cf}.col h3 small{flex-basis:100%;font-weight:400;font-size:11px;color:#d0c8bc}
.sec{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;color:${T.sub};letter-spacing:.08em;margin:14px 0 6px}.sec::after{content:"";flex:1;height:1px;background:${T.line}}
.leg{display:flex;gap:26px;align-items:center;font-size:12.5px;color:${T.sub};margin-top:24px}.leg span{display:flex;align-items:center;gap:8px}.leg i{width:17px;height:17px;border-radius:3px;background:#fff;border:1.5px solid ${T.line}}svg.ln{position:absolute;inset:0;overflow:visible;pointer-events:none}`
const head = (sub, en, who) =>
  `<header><h1>${E(D.name)}<span>${E(D.kind)}</span></h1><p>${sub}　·　<span class="mono">${en}</span></p>${who ? `<div class="who">${E(who[0])}<small class="mono">${who[1]}</small></div>` : ''}</header>`
const leg = (L, W = D.words ?? {}) =>
  `<div class="leg"><b>圖例</b>${L.map((l) => ({ page: '<span><i></i>頁面</span>', act: '<span><i></i>使用者操作</span>', key: `<span><i style="border:2px solid ${T.key};border-left-width:5px"></i>${W.key ?? '關鍵步驟'}</span>`, core: `<span><i style="border:2px solid ${T.key};border-left-width:5px"></i>核心流程經過的頁面</span>`, sys: `<span><i style="border:1.5px dashed ${T.sys};background:${T.sysbg}"></i>${W.sys ?? '系統或站方處理'}</span>`, q: '<span><b class="n q"></b>判斷</span>', num: `<span><b class="n">1</b>${W.num ?? '依序進行'}</span>`, loop: `<span><u style="width:22px;border-top:2px dashed ${T.key}"></u>${W.loop ?? '重來一次'}</span>` })[l]).join('')}</div>`
const card = (c, cls = '') =>
  `<div class="card ${c.key ? 'key' : ''} ${c.sys ? 'sys' : ''} ${cls}" ${c.id ? `data-id="${c.id}"` : ''}>${c.n !== undefined ? `<div style="display:flex;gap:11px;align-items:${c.s ? 'flex-start' : 'center'}">${c.n === '?' ? '<span class="n q"><i>?</i></span>' : `<span class="n">${c.n}</span>`}<div><b>${E(c.t)}</b>${c.s ? `<small>${E(c.s)}</small>` : ''}</div></div>` : `<b>${E(c.t)}</b>${c.s ? `<small>${E(c.s)}</small>` : ''}`}</div>`
const P = {
  ia: () => {
    const X = D.ia
    return (
      head('資訊架構', 'INFORMATION ARCHITECTURE') +
      `<main><div style="display:flex;gap:26px;margin-bottom:28px"><b style="font-size:12.5px;color:${T.sub};letter-spacing:.1em;padding-top:5px;white-space:nowrap">${E(D.words?.common ?? '全站共用')}</b><div style="display:flex;flex-wrap:wrap;gap:8px">${X.common.map((c) => `<span style="background:${T.chip};border-radius:4px;padding:5px 14px;font-size:13px">${E(c)}</span>`).join('')}</div></div>
    <div style="display:grid;grid-template-columns:repeat(${X.cols.length},1fr);gap:20px;align-items:start">${X.cols.map((c) => `<div class="col"><h3>${E(c.t)}<em>${c.g.flatMap((g) => g[1]).reduce((n, x) => n + (x.k || 1), 0)} ${D.words?.unit ?? '頁'}</em><small class="mono">${c.en}</small></h3><div>${c.g.map(([s, L]) => (s ? `<div class="sec">${E(s)}</div>` : '<div style="height:18px"></div>') + `<div style="display:grid;gap:9px">${L.map((l, i) => card({ ...l, id: X.tree ? `i-${c.en}-${s}-${i}` : undefined }, l.sub ? 'sub' : '')).join('')}</div>`).join('')}</div></div>`).join('')}</div><div style="display:flex;justify-content:space-between;align-items:end">${leg(['page', 'core', ...(X.num ? ['num'] : [])])}<span style="font-size:12px;color:${T.sub}">${E(X.foot)}</span></div></main><style>.sub{margin-left:20px}</style>`
    )
  },
  flow: () => {
    const F = D.flow,
      N = F.lanes.length,
      w = (1120 - 6 * (N - 1)) / N
    return (
      head('使用者流程', 'USER FLOW') +
      `<main><h2 style="font-size:16px">${E(F.t)}</h2><p style="font-size:13px;color:${T.sub};margin:3px 0 18px">${E(F.s)}</p><div style="position:relative"><div style="display:grid;grid-template-columns:repeat(${N},1fr);gap:6px">${F.lanes.map((l, i) => `<div style="background:${i === F.sys ? T.lane2 : T.lane};border-radius:4px;height:${52 + F.steps.length * 96 + 26}px"><div class="col"><h3 style="justify-content:center;height:56px;padding:6px;text-align:center">${E(l[0])}<small class="mono" style="text-align:center">${l[1]}</small></h3></div></div>`).join('')}</div>
    ${F.steps.map((s, i) => `<div style="position:absolute;top:${82 + i * 96}px;left:${s.lane * (w + 6) + 34}px;width:${w - 68}px">${card({ ...s, id: 's' + i })}</div>`).join('')}</div>${leg(['act', 'key', 'sys', 'q', 'num', 'loop'], { ...D.words, ...D.words?.flow })}</main><script>window.FLOW=${JSON.stringify(F.steps.map((s) => ({ loop: s.loop, yes: s.yes, no: s.no, again: s.again })))}</script>`
    )
  },
  role: (r) =>
    head('角色架構', 'ROLE ARCHITECTURE', [r.role, r.en]) +
    `<main><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:6px 0 26px">${[
      ['這是誰', r.who],
      ['想完成的事', r.goal, 1],
      ['從哪裡進來', r.from],
    ]
      .map(
        ([a, b, k]) =>
          `<div class="card" style="border-top:3px solid ${k ? T.key : T.head};padding:14px 12px 16px 18px;border-radius:3px"><small style="font-weight:700;letter-spacing:.08em">${a}</small><p style="font-size:14px;margin-top:5px;line-height:1.6">${E(b)}</p></div>`,
      )
      .join('')}</div>
    <div style="display:flex;align-items:center;gap:14px"><h2 style="font-size:16px">可以去的地方</h2><span class="mono" style="font-size:11.5px;color:${T.sub}">SITEMAP</span><i style="flex:1;height:1px;background:${T.line}"></i></div><p style="font-size:12.5px;color:${T.sub};margin:5px 0 16px">${E(r.nav)}</p>
    <div class="col" style="width:220px;margin:0 auto 40px" data-id="root"><h3 style="height:46px;justify-content:center;border-radius:4px">${E(r.root)}</h3></div><div style="display:grid;grid-template-columns:repeat(${r.map.length},1fr);gap:14px;align-items:start">${r.map.map((c, i) => `<div data-col="${i}">${card({ ...c, id: 'c' + i })}<div style="display:grid;gap:7px;margin:8px 0 0 22px">${(c.c ?? []).map((x, k) => card({ ...x, id: `c${i}k${k}` })).join('')}</div></div>`).join('')}</div>
    <div style="display:flex;align-items:center;gap:14px;margin-top:34px"><h2 style="font-size:16px">${E('主要任務：' + r.task.t)}</h2><span class="mono" style="font-size:11.5px;color:${T.sub}">KEY TASK FLOW</span><i style="flex:1;height:1px;background:${T.line}"></i></div><p style="font-size:12.5px;color:${T.sub};margin:5px 0 26px">${E(r.task.s)}</p>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:44px 40px">${r.task.steps.map((s, i) => `<div style="position:relative">${s.sys ? `<small style="position:absolute;top:-20px;left:2px;font-size:11.5px;font-weight:700;color:${T.sub}">由 ${E(s.by || '系統')}</small>` : ''}${card({ ...s, id: 't' + i })}</div>`).join('')}</div><div style="height:6px"></div>${leg(['page', 'key', 'num', 'sys', 'q'])}</main><script>window.TASK=${JSON.stringify(r.task.steps.map((s) => ({ no: s.no })))}</script>`,
}
const LINES = (T) => {
  const NS = 'http://www.w3.org/2000/svg',
    b = document.body,
    S = document.createElementNS(NS, 'svg')
  S.setAttribute('class', 'ln')
  S.setAttribute('width', b.scrollWidth)
  S.setAttribute('height', b.scrollHeight)
  S.innerHTML = `<defs><marker id="a" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 9 5 0 9z" fill="${T.arrow}"/></marker><marker id="k" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 9 5 0 9z" fill="${T.key}"/></marker></defs>`
  b.append(S)
  const R = (id) => {
      const e = document.querySelector(`[data-id="${id}"]`)
      if (!e) return null
      const r = e.getBoundingClientRect()
      return {
        x: r.left,
        y: r.top,
        w: r.width,
        h: r.height,
        r: r.right,
        b: r.bottom,
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2,
      }
    },
    line = (d, o = {}) => {
      const p = document.createElementNS(NS, 'path')
      p.setAttribute('d', d)
      p.setAttribute('fill', 'none')
      p.setAttribute('stroke', o.c || T.arrow)
      p.setAttribute('stroke-width', o.w || 1.6)
      if (o.dash) p.setAttribute('stroke-dasharray', '6 4')
      if (o.end !== 0) p.setAttribute('marker-end', o.c === T.key ? 'url(#k)' : 'url(#a)')
      S.append(p)
    },
    word = (t, x, y, o = {}) => {
      const e = document.createElement('b')
      e.textContent = t
      e.style.cssText = `position:absolute;left:${x}px;top:${y}px;font-size:12px;color:${T.key};background:${o.bg || 'transparent'};padding:0 5px;white-space:nowrap;${o.v ? 'writing-mode:vertical-rl;' : ''}`
      b.append(e)
    }
  if (R('s0'))
    FLOW.forEach((s, i) => {
      if (s.again) {
        const a = R('s' + i),
          t = R('s0'),
          x = 24
        line(`M${a.x} ${a.cy}H${x}V${t.cy}H${t.x - 2}`, { c: T.key, dash: 1 })
        word(s.again, x - 27, (a.cy + t.cy) / 2 - s.again.length * 6.5, { v: 1 })
      }
      const a = R('s' + i),
        z = R('s' + (i + 1))
      if (z) {
        if (Math.abs(a.cx - z.cx) < 4) line(`M${a.cx} ${a.b}V${z.y - 2}`)
        else {
          const m = (a.b + z.y) / 2
          line(`M${a.cx} ${a.b}V${m}H${z.cx}V${z.y - 2}`)
        }
        if (s.no) word(s.no, a.cx + 8, a.b + 3)
      }
      if (s.loop !== undefined) {
        const t = R('s' + s.loop),
          side = a.x < t.x ? 'l' : a.x > t.x ? 'x' : 'r'
        if (side === 'x') {
          line(`M${a.x} ${a.cy}H${t.cx - 60}V${t.b + 2}`, { c: T.key, dash: 1 })
          word(s.yes, a.x - 90, a.cy - 20)
        } else if (side === 'l') {
          line(`M${a.r} ${a.cy}H${t.cx + 60}V${t.b + 2}`, { c: T.key, dash: 1 })
          word(s.yes, a.r + 12, a.cy - 20)
        } else {
          line(`M${a.r} ${a.cy}H${a.r + 16}V${t.cy}H${t.r + 2}`, { c: T.key, dash: 1 })
          word(s.yes, a.r - 90, a.y - 9, { bg: '#fff' })
        }
      }
    })
  // 架構圖上，子頁接到上一層
  document.querySelectorAll('[data-id^="i-"].sub').forEach((e) => {
    let up = e.previousElementSibling
    while (up && up.classList.contains('sub')) up = up.previousElementSibling
    if (!up) return
    const a = R(up.dataset.id),
      z = R(e.dataset.id),
      key = e.classList.contains('key') || e.querySelector('.n')
    line(`M${a.x + 11} ${a.b}V${z.cy}H${z.x}`, { c: key ? T.key : T.tree, w: 1.4, end: 0 })
  })
  if (R('root')) {
    const r = R('root'),
      n = document.querySelectorAll('[data-col]').length,
      C = [...Array(n)].map((_, i) => R('c' + i)),
      m = r.b + 21
    line(`M${r.cx} ${r.b}V${m}`, { c: T.tree, end: 0 })
    line(`M${C[0].cx} ${m}H${C[n - 1].cx}`, { c: T.tree, end: 0 })
    C.forEach((c, i) => {
      line(`M${c.cx} ${m}V${c.y}`, { c: T.tree, end: 0 })
      for (let k = 0, q; (q = R(`c${i}k${k}`)); k++) line(`M${c.x + 11} ${c.b}V${q.cy}H${q.x}`, { c: T.tree, end: 0 })
    })
  }
  if (R('t0'))
    TASK.forEach((s, i) => {
      const a = R('t' + i),
        z = R('t' + (i + 1))
      if (!z) return
      if (z.y - a.y < 10) line(`M${a.r + 2} ${a.cy}H${z.x - 3}`)
      else {
        // 從這一排最高的框下面繞過去，線才不會穿過別的框
        const row = TASK.map((_, k) => R('t' + k)).filter((q) => Math.abs(q.y - a.y) < 10)
        const m = Math.max(...row.map((q) => q.b)) + 12
        line(`M${a.cx} ${a.b}V${m}H${z.cx}V${z.y - 3}`)
        if (s.no) word(s.no, a.cx + 6, a.b + 1)
      }
      if (s.no && z.y - a.y < 10) word(s.no, (a.r + z.x) / 2 - 5 - s.no.length * 6, a.cy - 24)
    })
}
;(async () => {
  const b = await chromium.launch(),
    p = await b.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 2 }),
    J = [
      ...(D.ia ? [['ia', P.ia()]] : []),
      ...(D.flow ? [['flow', P.flow()]] : []),
      ...D.roles.map((r) => ['role-' + r.id, P.role(r)]),
    ]
  for (const [k, h] of J) {
    await p.setContent(`<!doctype html><meta charset="utf-8"><style>${CSS}</style><body>${h}`)
    await p.evaluate(LINES, T)
    const bad = await p.evaluate(() => {
      const o = []
      for (const e of document.querySelectorAll('.card,h3,.who,.leg,header'))
        if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) o.push(e.textContent.slice(0, 20))
      return o
    })
    if (bad.length) console.log('放不下', k, bad)
    const f = `/tmp/arch-${k}.png`
    await p.screenshot({ path: f, fullPage: true })
    execFileSync(
      'python3',
      [
        '-c',
        `from PIL import Image;im=Image.open("${f}").convert("RGB");im.save("${OUT}${D.id}-${k}.webp","WEBP",quality=88,method=6);print("${k}",im.size)`,
      ],
      { stdio: 'inherit' },
    )
  }
  await b.close()
})()
