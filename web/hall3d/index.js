import { Hall3D } from './Hall3D.js'
import { MONO, SANS, SERIF } from './theme.js'
import './hall3d.css'

// 門牌、名牌是用畫布寫字，字型要先載入才不會寫成預設字型。最多等 1.5 秒
const DOOR =
  '蔡岳樺作品展展覽介紹展區導覽實績參與專案全紀錄把設計一路交付到往下捲動上滑推開大門十個案例可操作的從問題研究加上'
const loadFonts = ({ zones, record }) => {
  const items = zones.flatMap((zone) => zone.items)
  const titles = DOOR + zones.map((zone) => zone.label).join('') + items.map((item) => item.title).join('')
  const body =
    '我負責' +
    titles +
    items.map((item) => item.kicker + item.blurb + item.role).join('') +
    record.stats.map((s) => s.label).join('')
  const load = [
    document.fonts.load(`700 100px ${SERIF}`, titles),
    document.fonts.load(`500 40px ${SANS}`, body),
    document.fonts.load(`500 40px ${MONO}`, 'PORTFOLIO'),
  ]
  return Promise.race([Promise.all(load), new Promise((done) => setTimeout(done, 1500))]).catch(() => {})
}

/**
 * 準備好 3D 展示廳，回傳「開始」：給它首頁的 <section>，展廳就放進去；裝置跑不動會得到 null。
 * data 是 { zones, record: { stats, line }, openRecord }，見 content/hall.js
 */
export async function loadHall(data) {
  await loadFonts(data)
  return (section) => {
    try {
      return new Hall3D(section, data)
    } catch (error) {
      console.warn('3D 展示廳啟用失敗', error)
      return null
    }
  }
}
