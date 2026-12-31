// 展廳的顏色、字型、尺寸，和目前是哪種裝置
// ── 色票（沿用網站 :root）────────────────────────────────
export const C = {
  paper: '#141210',
  surface: '#1D1A17',
  surface2: '#262320',
  surface3: '#302C27',
  ink: '#F4F1E9',
  ink2: '#B4ACA0',
  ink3: '#857D71',
  accent: '#C9A86A',
  accentDark: '#E2C790',
  wall: '#3A332C',
  wallEnd: '#322C26',
  mat: '#EFE8D8',
  frame: '#15120F',
}
// 展廳主題（牆面、地面、燈光）。預設主題由 <html data-hall-theme> 或網址 ?hall= 指定
export const THEMES = {
  night: {
    name: '夜間展廳',
    bg: '#141210',
    wall: '#3A332C',
    end: '#322C26',
    ceil: '#100E0C',
    floor: '#16130F',
    fr: 0.42,
    refl: '#8A8178',
    fog: [0.036, 0.024],
    hemi: 0.42,
    env: 0.28,
    exp: 1.3,
    fill: 6,
    pools: 0.75,
    spot: 1,
    ui: 'dark',
  },
  museum: {
    name: '暖白美術館',
    bg: '#E8E2D7',
    wall: '#E7E1D6',
    end: '#DCD4C6',
    ceil: '#F1ECE4',
    floor: '#8A8378',
    fr: 0.36,
    refl: '#C9C2B6',
    fog: [0.01, 0.006],
    hemi: 1.15,
    env: 0.75,
    exp: 1.0,
    fill: 12,
    pools: 0.22,
    spot: 0.8,
    ui: 'light',
  },
  greige: {
    name: '灰褐畫廊',
    bg: '#3B3530',
    wall: '#8C8276',
    end: '#7E7468',
    ceil: '#2A2521',
    floor: '#3A2F26',
    fr: 0.4,
    refl: '#9C9286',
    fog: [0.016, 0.01],
    hemi: 0.95,
    env: 0.55,
    exp: 1.15,
    fill: 10,
    pools: 0.45,
    spot: 1,
    ui: 'light',
  },
  green: {
    name: '墨綠展廳',
    bg: '#17201C',
    wall: '#3C5246',
    end: '#33473C',
    ceil: '#141B18',
    floor: '#2B241D',
    fr: 0.4,
    refl: '#8E9A90',
    fog: [0.018, 0.012],
    hemi: 0.9,
    env: 0.5,
    exp: 1.2,
    fill: 10,
    pools: 0.5,
    spot: 1,
    ui: 'dark',
  },
}
export const TH =
  THEMES[new URLSearchParams(location.search).get('hall') || document.documentElement.dataset.hallTheme || 'greige'] ||
  THEMES.greige
export const SERIF = '"Noto Serif TC","Noto Serif CJK TC",Georgia,serif'
export const SANS = '"Noto Sans TC","Noto Sans CJK TC","PingFang TC",sans-serif'
export const MONO = '"JetBrains Mono",ui-monospace,Menlo,monospace'

export const W = 8,
  H = 4.3,
  Z0 = 9 // 展廳寬、高、入口
export const EYE = 1.62

export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
export const coarse = matchMedia('(pointer: coarse)').matches
// 裝置：電腦（滑鼠＋鍵盤）、平板（觸控大螢幕）、手機（觸控小螢幕）——操作方式與說明各自不同
export const devOf = () => (!coarse ? 'desk' : Math.min(innerWidth, innerHeight) >= 600 ? 'tab' : 'phone')
export const LOW = coarse || (navigator.hardwareConcurrency || 8) <= 4 || Math.min(innerWidth, innerHeight) < 600

/** 展廳的底牆位置，依展品數量自動延伸（exhibits 的 layout 會改） */
export const room = { end: -26 }
