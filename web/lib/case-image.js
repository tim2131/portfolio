const VERSION = '5' // 換掉 cases/ 底下的圖時加一，瀏覽器才會抓新的

/** 案例截圖：一般 1200 寬，高解析螢幕和看大圖用 @2x */
export function shot(dir, file, title, note) {
  const src = `cases/v2/${dir}/${file}.webp?v=${VERSION}`
  const full = `cases/v2/${dir}/${file}@2x.webp?v=${VERSION}`
  return { title, note, src, full, srcset: `${src} 1200w, ${full} 2400w`, w: 1200, h: 750 }
}
export const brandImage = (file) => `cases/brand/${file}.svg?v=${VERSION}`
