import { groups } from './works/index.js'

/** 3D 展示廳的展區和展品，跟首頁的分組一樣 */
export const hallPlan = () => ({
  zones: groups.map((group) => ({
    id: group.id,
    letter: group.letter,
    label: group.label,
    en: group.en,
    items: group.works.map((work) => ({
      slug: work.slug,
      to: '#/case/' + work.slug,
      kicker: work.kicker,
      title: work.title,
      blurb: work.summary,
      role: work.role,
      cover: work.image,
      art: work.image,
      device: work.hall.device ?? 'web',
      screens: work.hall.screens,
    })),
  })),
})
