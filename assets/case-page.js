// 案例頁：把案例資料排成「這是什麼、我負責什麼、成果 → 問題／做法／結果 → 三個設計決定 → 流程與架構 → 主要畫面」。
// 內容在 assets/cases.js，外觀在 assets/case-page.css；這裡只管結構、頁籤和看大圖。首頁的證書看大圖也在這裡（最下面）
;(() => {
  const E = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const V = '5'
  const pic = (dir, f, alt, eager) =>
    `<img src="cases/v2/${dir}/${f}.webp?v=${V}" srcset="cases/v2/${dir}/${f}.webp?v=${V} 1200w, cases/v2/${dir}/${f}@2x.webp?v=${V} 2400w" sizes="SIZES" width="1200" height="750" alt="${E(alt)}" ${eager ? '' : 'loading="lazy" '}decoding="async">`
  const shot = (dir, f, title, note, sizes, eager) =>
    `<button type="button" class="cp-im" data-big="cases/v2/${dir}/${f}@2x.webp?v=${V}" data-t="${E(title)}" data-n="${E(note)}" aria-label="放大：${E(title)}">${pic(dir, f, title, eager).replace('SIZES', sizes)}</button>`
  const tabs = (label, list) =>
    `<div class="cp-tabs" role="tablist" aria-label="${label}">${list.map((t, i) => `<button type="button" role="tab" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-k="${E(t)}">${E(t)}</button>`).join('')}</div>`

  // 依螢幕寬度換成桌機、平板或手機版的 Figma 起點（編號在 assets/cases.js 最下面）
  const proto = (d) => {
    const w = innerWidth, s = (window.FIGMA_START || {})[d.slug]?.[w <= 600 ? 2 : w <= 1100 ? 1 : 0]
    if (!d.figmaProtoUrl || !s) return d.figmaProtoUrl
    const u = new URL(d.figmaProtoUrl)
    u.searchParams.set('page-id', s[0]); u.searchParams.set('node-id', s[1].replace(':', '-')); u.searchParams.set('starting-point-node-id', s[1])
    return u.href
  }

  // LOGO 與標準字（有做品牌識別的作品才有）：完整組合 → 每個部分在說什麼 → 向量線稿
  const brand = (b) => {
    if (!b) return ''
    const src = (f) => `cases/brand/${f}.svg?v=${V}`
    const img = (f, alt, w, h) => `<img src="${src(f)}" alt="${E(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async">`
    return `<section class="cp-sec cp-brand"><div class="w"><p class="k">LOGO 與標準字</p><h2>${b.title.split(/(?<=，)/).map((x) => `<span>${E(x)}</span>`).join('')}</h2><p class="m">${E(b.lead)}</p>
<div class="cp-lock" style="--bg:${b.bg}">${img(b.mark.src, b.mark.alt, 286, 285)}${img(b.word.src, b.word.alt, 398, 105)}<span class="s">${E(b.sign)}</span></div>
<div class="cp-glyphs">${b.parts.map((x) => `<figure><div style="--bg:${b.bg}">${img(x.src, x.t, 100, 105)}</div><figcaption><h3>${E(x.t)}</h3><p class="m">${E(x.p)}</p></figcaption></figure>`).join('')}</div>
<figure class="cp-wire"><div>${img(b.mark.src + '-wire', '標誌的向量線稿', 286, 285)}${img(b.word.src + '-wire', '標準字的向量線稿', 398, 105)}</div><figcaption class="s">${E(b.wire)}</figcaption></figure></div></section>`
  }

  function html(d, next) {
    const c = window.CASES[d.slug]
    const links = [[d.prototypeUrl, '試用上線網站 ↗'], [d.adminUrl, '一鍵進後台 ↗'], [proto(d), 'Figma 原型 ↗'], [d.figmaUrl, '設計稿 ↗'], [d.proposalUrl, '企劃書 PDF ↓']].filter((x) => x[0])
    const old = (t) => (d.screens || []).find((x) => x.title.replace(/\s/g, '').includes(t.replace(/\s/g, '')))?.note
    const arch = [...(d.arch || []).map((a) => [a.title, a]), ...(d.archRoles || []).map((r) => [r.role.replace(/（.*）/, ''), { ...r, note: r.who }])].sort((a, b) => (b[0] === '使用者流程') - (a[0] === '使用者流程'))
    const roles = [...new Set(c.shots.map((s) => s[3]))]
    return `
<section class="cp-top"><div class="w"><div>
  <p class="k">${E(d.kicker)}</p><h1>${c.head.map((x) => `<span>${E(x)}</span>`).join('')}</h1>
  <p class="m"><b style="color:var(--ink)">${E(d.title)}</b>　${E(c.lead)}</p>
  <p class="s cp-role"><b>我負責</b>${E(d.role)}</p>
  <div class="cp-facts">${c.facts.map(([n, l]) => `<div><b>${E(n)}</b><span class="s">${E(l).split('，').map((q, i, a) => `<i>${q}${i < a.length - 1 ? '，' : ''}</i>`).join('')}</span></div>`).join('')}</div>
  <div class="cp-acts">${links.map(([u, l], i) => `<a href="${E(u)}" target="_blank" rel="noopener"${i ? '' : ' class="on"'}>${l}</a>`).join('')}</div>
</div><figure class="case-art"><div class="art-frame"><span class="g"><span class="i"><img src="${E(d.art)}" alt="${E(d.title)} 主畫面" width="1760" height="1100" decoding="async" fetchpriority="high"></span></span></div></figure></div></section>
<section class="cp-brief" aria-label="30 秒看懂"><div class="w">${['問題', '做法', '結果'].map((k, i) => `<div><p class="k">${k}</p><h3>${E(c.brief[i][0])}</h3><p class="m">${E(c.brief[i][1])}</p></div>`).join('')}</div></section>
${brand(c.brand)}<section class="cp-sec"><div class="w"><p class="k">設計決定</p><h2>我做的三個關鍵決定</h2>${c.decisions
      .map((x, i) => `<div class="cp-dec">${shot(c.dir, x.img, x.h, x.b + x.b2 + x.c, '(max-width:1080px) 94vw, 720px', !i)}<div><h3><span class="k no">0${i + 1}</span>${E(x.h)}</h3><dl><dt>問題</dt><dd>${E(x.a)}</dd><dt>做法</dt><dd><b>${E(x.b)}</b>${E(x.b2)}</dd><dt>結果</dt><dd>${E(x.c)}</dd></dl></div></div>`)
      .join('')}</div></section>
<section class="cp-sec cp-arch"><div class="w"><p class="k">流程與架構</p><h2>${E(c.archTitle)}</h2>${tabs('流程與架構', arch.map((a) => a[0]))}${arch
      .map(([t, a], i) => `<div role="tabpanel" data-p="${E(t)}"${i ? ' hidden' : ''}><p class="m">${E(a.note)}</p><button type="button" class="cp-im" style="--r:${a.w}/${a.h}" data-big="${E(a.src)}" data-t="${E(t)}" data-n="${E(a.note)}" aria-label="放大：${E(t)}"><img src="${E(a.src)}" width="${a.w}" height="${a.h}" alt="${E(d.title + ' ' + t)}" loading="lazy" decoding="async"></button></div>`)
      .join('')}</div></section>
<section class="cp-sec"><div class="w"><p class="k">主要畫面</p><h2>不同身分會看到的畫面</h2>${roles.length > 1 ? tabs('依身分篩選', ['全部', ...roles]) : '<div style="height:24px"></div>'}<div class="cp-gal">${c.shots
      .map(([f, t, s, r]) => `<figure data-r="${E(r)}">${shot(c.dir, f, t, old(t) || s, '(max-width:560px) 94vw, (max-width:820px) 46vw, 384px')}<figcaption><h3>${E(t)}</h3><p class="s">${E(s)}</p></figcaption></figure>`)
      .join('')}</div>
<details class="cp-more"><summary>更多說明：問題怎麼發生、顏色和元件的規則</summary><div class="g">${(d.problems || []).map((p) => `<div><h3>${E(p.title)}</h3><p class="m">${E(p.body)}</p><p class="s">${E(p.cause)}</p></div>`).join('')}<div class="full"><h3>${E(d.systemTitle)}</h3><p class="m">${E(d.systemNote)}</p></div></div></details>
<div class="cp-end"><div><p class="k">工具</p><p>${E(d.tools)}</p></div><div><p class="k">期間</p><p>${E(d.period)}</p></div>${next ? `<a href="#/case/${E(next.slug)}"><p class="k">下一件作品</p><h3>${E(next.title)} →</h3></a>` : ''}</div>
${d.disclaimer ? `<p class="s note">${E(d.disclaimer)}</p>` : '<div class="note"></div>'}</div></section>
<dialog class="cp-box" aria-label="看大圖"><div class="pic"><img alt=""></div><div class="cap"><div><h3></h3><p></p></div><button type="button" data-go="-1" aria-label="上一張">←</button><button type="button" data-go="1" aria-label="下一張">→</button><button type="button" data-x aria-label="關閉">✕</button></div></dialog>`
  }

  function bind(el) {
    // 頁籤：架構圖換張、畫面依身分篩選；左右鍵可以切換
    const pick = (b) => {
      const box = b.parentElement
      for (const x of box.children) { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1 }
      const sec = box.closest('section'), k = b.dataset.k
      sec.querySelectorAll('[role=tabpanel]').forEach((p) => (p.hidden = p.dataset.p !== k))
      sec.querySelectorAll('.cp-gal figure').forEach((f) => (f.hidden = k !== '全部' && f.dataset.r !== k))
    }
    const dlg = el.querySelector('dialog'), big = dlg.querySelector('.pic img')
    let list = [], at = 0
    const show = (i) => {
      at = (i + list.length) % list.length
      const b = list[at]
      big.src = b.dataset.big; big.alt = b.dataset.t
      dlg.querySelector('h3').textContent = b.dataset.t; dlg.querySelector('.cap p').textContent = b.dataset.n
      dlg.querySelector('.pic').scrollTop = 0
    }
    el.addEventListener('click', (e) => {
      const t = e.target.closest('[role=tab]'); if (t) return pick(t)
      const im = e.target.closest('.cp-im')
      if (im) { list = [...el.querySelectorAll('.cp-im')].filter((x) => x.offsetParent); show(list.indexOf(im)); dlg.showModal(); return }
      const go = e.target.closest('[data-go]'); if (go) return show(at + +go.dataset.go)
      if (e.target.closest('[data-x]') || e.target === dlg) dlg.close()
    })
    el.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return
      if (dlg.open) return show(at + d)
      const t = e.target.closest('[role=tab]'); if (!t) return
      const all = [...t.parentElement.children], n = all[(all.indexOf(t) + d + all.length) % all.length]; pick(n); n.focus(); n.scrollIntoView({ block: 'nearest', inline: 'center' })
    })
  }
  window.CasePage = { html, bind }

  // 首頁「學習與證書」：點證書看大圖
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cert]'); if (!b) return
    const d = document.createElement('dialog')
    d.className = 'cp-box cert-box'; d.setAttribute('aria-label', '看大圖')
    d.innerHTML = `<div class="pic"><img src="${E(b.dataset.cert)}" alt="${E(b.querySelector('img').alt)}"></div><div class="cap"><div><h3>${E(b.getAttribute('aria-label').replace('放大：', ''))}</h3></div><button type="button" aria-label="關閉">✕</button></div>`
    d.addEventListener('click', (x) => { if (x.target === d || x.target.closest('button')) d.close() })
    d.addEventListener('close', () => { d.remove(); b.focus() })
    document.body.append(d); d.showModal()
  })
})()
