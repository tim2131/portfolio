/** 依螢幕寬度，把 Figma 播放模式的起點換成桌機、平板或手機版 */
export function prototypeUrl(work) {
  const url = work.links.prototype
  const start = work.figmaStart?.[innerWidth <= 600 ? 'phone' : innerWidth <= 1100 ? 'tablet' : 'desktop']
  if (!url || !start) return url
  const [page, frame] = start
  const target = new URL(url)
  target.searchParams.set('page-id', page)
  target.searchParams.set('node-id', frame.replace(':', '-'))
  target.searchParams.set('starting-point-node-id', frame)
  return target.href
}
