// 頁首選單。id 對應首頁的區塊，順序就是頁面由上到下的順序
export const sections = [
  { id: 'work', label: '作品' },
  { id: 'record', label: '實績' },
  { id: 'about', label: '關於' },
  { id: 'learn', label: '證書' },
]
export const contact = { id: 'contact', label: '聯絡' }
export const sectionIds = [...sections, contact].map((section) => section.id)
