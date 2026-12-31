// 畫布貼圖和數學小工具
import * as THREE from 'three'

export const lerp = (a, b, t) => a + (b - a) * t
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10)
// 畫作的細顆粒：256×256 的黑白雜訊（透明度很低），算一次、之後每幅畫都拿來鋪
let _grain = null
export function grainTile() {
  if (_grain) return _grain
  const cv = document.createElement('canvas')
  cv.width = cv.height = 256
  const g = cv.getContext('2d'),
    im = g.createImageData(256, 256),
    d = im.data
  for (let k = 0; k < d.length; k += 4) {
    const v = Math.random() < 0.5 ? 0 : 255
    d[k] = d[k + 1] = d[k + 2] = v
    d[k + 3] = Math.random() * 16
  }
  g.putImageData(im, 0, 0)
  return (_grain = cv)
}
export function canvasTex(w, h, draw, srgb = true) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const g = cv.getContext('2d')
  draw(g, w, h)
  const t = new THREE.CanvasTexture(cv)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 16
  return t
}
export function noiseTex(size, base, amp, scale, rep) {
  // 柔和的雜訊（牆面灰泥、地面石材的粗糙度）
  const t = canvasTex(
    size,
    size,
    (g, w, h) => {
      const img = g.createImageData(w, h)
      const d = img.data
      const grid = []
      const n = scale
      for (let i = 0; i <= n; i++) {
        grid[i] = []
        for (let j = 0; j <= n; j++) grid[i][j] = Math.random()
      }
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const gx = (x / w) * n,
            gy = (y / h) * n,
            ix = Math.floor(gx),
            iy = Math.floor(gy),
            fx = gx - ix,
            fy = gy - iy
          const sx = fx * fx * (3 - 2 * fx),
            sy = fy * fy * (3 - 2 * fy)
          const a = grid[iy][ix],
            b = grid[iy][(ix + 1) % (n + 1)],
            c = grid[(iy + 1) % (n + 1)][ix],
            e = grid[(iy + 1) % (n + 1)][(ix + 1) % (n + 1)]
          let v = lerp(lerp(a, b, sx), lerp(c, e, sx), sy)
          v = base + (v - 0.5) * amp + (Math.random() - 0.5) * amp * 0.35
          const k = (y * w + x) * 4
          d[k] = d[k + 1] = d[k + 2] = clamp(v * 255, 0, 255)
          d[k + 3] = 255
        }
      g.putImageData(img, 0, 0)
    },
    false,
  )
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(rep[0], rep[1])
  return t
}
export function wrapText(g, text, x, y, maxW, lh, maxLines) {
  const chars = [...text]
  let line = '',
    lines = []
  for (const ch of chars) {
    if (g.measureText(line + ch).width > maxW && line) {
      lines.push(line)
      line = ch
    } else line += ch
  }
  if (line) lines.push(line)
  if (maxLines && lines.length > maxLines) {
    lines = lines.slice(0, maxLines)
    lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…'
  }
  lines.forEach((l, i) => g.fillText(l, x, y + i * lh))
  return lines.length
}

// 展區名牌的牌面：霧面、微微自發光，燈打在上面不會反光把字洗白
export const signFace = (map) =>
  new THREE.MeshLambertMaterial({ map, emissive: '#FFFFFF', emissiveMap: map, emissiveIntensity: 0.3 })
// 兩扇門中間的門縫：深色細線加兩側微亮的倒角（畫在文字底下，不影響閱讀）
export const doorSeam = (c, w, h) => {
  c.save()
  c.fillStyle = 'rgba(0,0,0,.85)'
  c.fillRect(w / 2 - 4, 0, 8, h)
  c.fillStyle = 'rgba(214,190,150,.20)'
  c.fillRect(w / 2 - 9, 0, 4, h)
  c.fillRect(w / 2 + 5, 0, 4, h)
  c.restore()
}
