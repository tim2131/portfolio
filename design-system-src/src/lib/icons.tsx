// 線條圖示：24 格、1.8 線寬，跟文字一起用時預設 16px
import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement> & { size?: number }
const base = (size = 16): SVGProps<SVGSVGElement> => ({
  width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false,
})
const mk = (d: string | string[]) => ({ size, ...rest }: P) => (
  <svg {...base(size)} {...rest}>{(Array.isArray(d) ? d : [d]).map((p, i) => <path key={i} d={p} />)}</svg>
)

export const IconCheck = mk('M5 12.5l4.5 4.5L19 7.5')
export const IconX = mk(['M6 6l12 12', 'M18 6L6 18'])
export const IconPlus = mk(['M12 5v14', 'M5 12h14'])
export const IconSearch = mk(['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M20 20l-4-4'])
export const IconChevronDown = mk('M6 9l6 6 6-6')
export const IconChevronLeft = mk('M15 6l-6 6 6 6')
export const IconChevronRight = mk('M9 6l6 6-6 6')
export const IconSort = mk(['M8 9l4-4 4 4', 'M16 15l-4 4-4-4'])
export const IconSortUp = mk(['M8 10l4-4 4 4', 'M12 6v13'])
export const IconSortDown = mk(['M16 14l-4 4-4-4', 'M12 18V5'])
export const IconInfo = mk(['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 11v5', 'M12 7.5v.5'])
export const IconAlert = mk(['M12 3.5l9.5 16.5h-19z', 'M12 10v4', 'M12 17v.5'])
export const IconCheckCircle = mk(['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M8 12.5l2.8 2.8L16.5 9.5'])
export const IconXCircle = mk(['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M9 9l6 6', 'M15 9l-6 6'])
export const IconUpload = mk(['M12 15V4', 'M7.5 8.5L12 4l4.5 4.5', 'M5 15v3.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V15'])
export const IconFile = mk(['M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z', 'M14 3v5h5'])
export const IconSend = mk(['M21 3L10 14', 'M21 3l-7 18-4-7-7-4z'])
export const IconUndo = mk(['M9 14L4 9l5-5', 'M4 9h10.5a5.5 5.5 0 0 1 0 11H11'])
export const IconClock = mk(['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7v5l3 2'])
export const IconInbox = mk(['M3 13h5l1.5 3h5L16 13h5', 'M5.5 5h13L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z'])
export const IconUser = mk(['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21a8 8 0 0 1 16 0'])
export const IconFilter = mk('M4 5h16l-6 7.5V19l-4 1.5v-8z')
export const IconRefresh = mk(['M20 11a8 8 0 0 0-14.5-4.5L4 8', 'M4 4v4h4', 'M4 13a8 8 0 0 0 14.5 4.5L20 16', 'M20 20v-4h-4'])
export const IconExternal = mk(['M14 4h6v6', 'M20 4l-9 9', 'M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'])
export const IconMenu = mk(['M4 7h16', 'M4 12h16', 'M4 17h16'])
export const IconCopy = mk(['M9 9h10v11H9z', 'M5 15V4h10'])
export const IconPalette = mk(['M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3.5 3H16a2 2 0 0 0-1.5 3.3A1.6 1.6 0 0 1 12 21z', 'M7.5 11.5v.01', 'M10.5 7.5v.01', 'M15 8v.01'])
