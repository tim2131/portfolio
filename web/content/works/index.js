// 所有作品。新增一件：在這個資料夾加一個檔案，再放進下面的分組就好。首頁、展示廳、案例頁都從這裡讀
import smartScheduling from './smart-scheduling.js'
import cyberAcademy from './cyber-academy.js'
import englishTestApp from './english-test-app.js'
import highschoolWebsite from './highschool-website.js'
import accountingWebsite from './accounting-website.js'
import designSystem from './design-system.js'
import zhuzhanCms from './zhuzhan-cms.js'
import camp5Remake from './camp5-remake.js'
import bit8Toys from './8bit-toys.js'
import mistMarket from './mist-market.js'

// 還沒公開的作品：把 slug 放進來，平常就看不到；網址加上 ?preview 才會出現
const DRAFT = []
const preview = /[?&]preview\b/.test(location.search)
const open = (list) => list.filter((work) => preview || !DRAFT.includes(work.slug))

// 陣列的順序就是首頁和展示廳的順序
export const groups = [
  {
    letter: 'A',
    id: 'client',
    label: '學校與委託專案',
    en: 'CLIENT PROJECTS',
    works: open([smartScheduling, cyberAcademy, englishTestApp, highschoolWebsite, accountingWebsite, designSystem]),
  },
  {
    letter: 'B',
    id: 'personal',
    label: '個人作品',
    en: 'PERSONAL PROJECTS',
    works: open([zhuzhanCms, camp5Remake, bit8Toys, mistMarket]),
  },
]

export const works = groups.flatMap((group) => group.works)
export const findWork = (slug) => works.find((work) => work.slug === slug)
/** 下一件作品，最後一件接回第一件 */
export const nextWork = (slug) => works[(works.findIndex((work) => work.slug === slug) + 1) % works.length]
