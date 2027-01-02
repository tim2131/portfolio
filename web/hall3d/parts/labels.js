// 畫作旁邊的名牌：編號、作品名稱、我負責什麼。
// 字級用「走到畫作前，螢幕上看到幾 px」來算：牆上放不下看得清楚的字，就只留編號和名稱；再放不下就不掛
import * as THREE from 'three'
import { MONO, SANS, SERIF } from '../theme.js'
import { canvasTex, signFace } from '../tools.js'

const GAP = 0.16 // 跟畫框的距離（公尺）
const TALL = 1.34 // 最高跟畫框差不多高
const HANG = 1.72 // 掛的高度，跟畫作的中心一樣
const INK = '#1C1814',
  GOLD = '#8A6420',
  PAPER = '#F6F1E6'

const words = (text) => {
  const list = [...new Intl.Segmenter('zh-Hant', { granularity: 'word' }).segment(text)].map((w) => w.segment)
  // 標點跟著前面的字，不會跑到行首；「UI／UX」「LOGO 與」不拆開
  return list.reduce((out, word) => {
    if (out.length && (/^[、；，。／/\s]+$/.test(word) || /／$/.test(out.at(-1)))) out[out.length - 1] += word
    else out.push(word)
    return out
  }, [])
}

/** 照詞斷行，每一行長度盡量平均。回傳每一行的字 */
const breakLines = (c, text, width) => {
  // 「資訊架構、」這種一整項能放進一行就不拆開，放不下才照詞拆
  const parts = text
    .split(/(?<=[、；])/)
    .flatMap((part) => (/[、；]/.test(text) && c.measureText(part).width <= width ? [part] : words(part)))
  const wrap = (limit) => {
    const lines = ['']
    for (const part of parts) {
      if (lines.at(-1) && c.measureText((lines.at(-1) + part).trimEnd()).width > limit) lines.push('')
      lines[lines.length - 1] += part
    }
    return lines.map((line) => line.trim())
  }
  const best = wrap(width)
  for (let limit = width * 0.5; limit < width; limit += 6) {
    const lines = wrap(limit)
    if (lines.length === best.length && lines.every((line) => c.measureText(line).width <= width)) return lines
  }
  return best
}

/** 作品名稱：中文名和英文名放不進同一行時，各自一行（築站／ZHUZHAN CMS） */
const titleLines = (c, title, width) => {
  const [zh, en] = title.split(/(?<=[\u4e00-\u9fff]) (?=[A-Za-z0-9].*)/)
  const ok = en && c.measureText(title).width > width && [zh, en].every((part) => c.measureText(part).width <= width)
  return ok ? [zh, en] : breakLines(c, title, width)
}

const pen = document.createElement('canvas').getContext('2d')
const fits = (lines, width) => lines.every((line) => pen.measureText(line).width <= width)

// 由詳細到簡單的三種版面，單位是螢幕上的 px：牆上夠高用 full，矮的螢幕用 tight，很窄只寫編號和名稱
const LAYOUTS = [
  { pad: 18, title: 23, text: 14.5, gap: 12, rule: 18, head: 27, widths: [236, 212, 190, 270, 300, 330] },
  { pad: 14, title: 20, text: 14, gap: 7, rule: 0, head: 25, widths: [236, 212, 270, 300, 330, 360] },
  { pad: 11, title: 15, text: 0, gap: 5, widths: [150, 132, 116, 102] },
]

/** 算好名牌的內容要多高。放不下回傳 null */
const compose = (item, w, maxH, k, layout) => {
  const pad = layout.pad * k
  const inner = w - pad * 2
  const size = { no: 13 * k, title: layout.title * k, text: layout.text * k }
  pen.font = `700 ${size.title}px ${SERIF}`
  const title = titleLines(pen, item.title, inner)
  if (title.length > 3 || !fits(title, inner)) return null
  const rows = []
  let y = pad + size.no
  rows.push({ t: 'no', y })
  y += layout.gap * k
  for (const text of title) rows.push({ t: 'title', text, y: (y += size.title * 1.32) })
  if (layout.text) {
    pen.font = `500 ${size.text}px ${SANS}`
    const role = breakLines(pen, item.role, inner)
    if (!fits(role, inner)) return null
    if (layout.rule) rows.push({ t: 'rule', y: (y += layout.rule * k) })
    rows.push({ t: 'head', y: (y += layout.head * k) })
    y += 2 * k
    for (const text of role) rows.push({ t: 'text', text, y: (y += size.text * 1.6) })
  }
  const h = y + pad + k
  return h <= maxH ? { rows, size, pad, w, h, k } : null
}

const paint = (item, { rows, size, pad, w, h, k }) =>
  canvasTex(Math.round(w * 3), Math.round(h * 3), (c) => {
    c.scale(3, 3)
    c.fillStyle = PAPER
    c.fillRect(0, 0, w, h)
    c.strokeStyle = 'rgba(138,100,32,.45)'
    c.lineWidth = k
    c.strokeRect(5 * k, 5 * k, w - 10 * k, h - 10 * k)
    for (const { t, text, y } of rows) {
      c.fillStyle = t === 'no' || t === 'head' || t === 'rule' ? GOLD : INK
      if (t === 'rule') c.fillRect(pad, y - 2 * k, 34 * k, 2 * k)
      else {
        c.font =
          t === 'no'
            ? `600 ${size.no}px ${MONO}`
            : t === 'title'
              ? `700 ${size.title}px ${SERIF}`
              : `${t === 'head' ? 700 : 500} ${t === 'head' ? size.no : size.text}px ${SANS}`
        c.fillText(t === 'no' ? `NO. ${String(item.n).padStart(2, '0')}` : t === 'head' ? '我負責' : text, pad, y)
      }
    }
  })

export const Labels = (Base) =>
  class extends Base {
    /** 先準備一塊空白的名牌，掛在畫作的左手邊；大小和字等 hangLabels() 算 */
    label(item, group, half) {
      const side = new THREE.MeshStandardMaterial({ color: '#D9D1BF', roughness: 0.9 })
      const face = signFace(null)
      face.emissiveIntensity = 0.42
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [side, side, side, side, face, side])
      mesh.castShadow = mesh.receiveShadow = true
      group.add(mesh)
      ;(this.labels ||= []).push({ item, mesh, face, half })
    }

    /** 展台不能站到右下角的按鈕後面：算出鏡頭至少要往右移幾公尺 */
    clearOfButtons(half, far, eye) {
      const vw = Math.max(1, this.view.clientWidth),
        vh = Math.max(1, this.view.clientHeight)
      const px = vh / 2 / this.tanOf(vw / vh) / (far - 0.93) // 展台最靠近觀眾的那一面，1 公尺是幾 px
      const ctrl = this.view.querySelector('.h3d-ctrl')
      if (vh / 2 + eye * px < ctrl.offsetTop - 8) return 0
      return half + 0.79 - (ctrl.offsetLeft - 14 - vw / 2) / px
    }

    /**
     * 站在這件作品前 far 公尺、視線高 eye 公尺的地方看：決定名牌多大、寫多少字。
     * 回傳鏡頭要往右移幾公尺，讓「名牌＋畫作＋展台」在畫面上左右平衡
     */
    hangLabel(n, far, eye) {
      const label = this.labels.find((x) => x.item.n === n)
      const { item, mesh, face, half } = label
      const vw = Math.max(1, this.view.clientWidth),
        vh = Math.max(1, this.view.clientHeight)
      const px = vh / 2 / this.tanOf(vw / vh) / far // 1 公尺在螢幕上是幾 px
      // 手機網址列收合時畫面會高一點，東西跟著放大，先留空間
      const slack = matchMedia('(pointer: coarse)').matches ? 1.12 : 1.02
      const left = vw / 2 - (0.12 + half + GAP) * px * slack // 名牌右緣最左會到哪
      const menu = this.view.querySelector('.h3d-menu')
      const k = Math.min(1.7, Math.max(1, vh / 860))
      /** 會碰到左上角的選單，就只能用選單右邊的空間 */
      const room = (tall) => {
        const top = (vh / 2 - (HANG - eye) * px - tall / 2) / slack
        const edge = top < menu.offsetTop + menu.offsetHeight + 8 ? menu.offsetLeft + menu.offsetWidth + 10 : 8
        return (left - edge) / slack
      }
      // 鏡頭往右移多少，展台才不會站到右下角的按鈕後面；名牌跟著往左，所以要挑放得下的大小
      const move = Math.max(0.12, this.clearOfButtons(half, far, eye))
      let shift = (move - 0.12) * px
      const fits = () => {
        for (const layout of LAYOUTS)
          for (const w of layout.widths) {
            const next = compose(item, w * k, TALL * px, k, layout)
            if (next && next.w <= room(next.h) - shift) return next
          }
        return null
      }
      let plan = fits()
      if (!plan) {
        shift = 0
        plan = fits()
      }
      label.plan = plan
      mesh.visible = !!plan
      if (plan) {
        const w = plan.w / px
        mesh.scale.set(w, plan.h / px, 0.014)
        mesh.position.set(-(half + GAP + w / 2), 0, 0.008)
        face.map?.dispose()
        face.map = face.emissiveMap = paint(item, plan)
        face.needsUpdate = true
        return 0.12 + shift / px
      }
      // 不掛名牌（直式手機）：畫作和展台移到畫面中間，右邊留給導覽的小點
      const right = half + 0.9,
        map = vw <= 767 ? 48 : 124
      return Math.min((right - half) / 2 + (map - 16) / 2 / px, (vw / 2 - 16) / px - half)
    }
  }
