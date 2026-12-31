import { createRouter, createWebHashHistory } from 'vue-router'
import { headerHeight, settleOn } from './lib/jump.js'
import CaseView from './views/CaseView.vue'
import HomeView from './views/HomeView.vue'

export default createRouter({
  // GitHub Pages 只放靜態檔案，網址用 # 才不用伺服器設定
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/case/ncku-scheduling', redirect: '/case/smart-scheduling' }, // 改名前的舊連結
    { path: '/case/:slug', name: 'case', component: CaseView, props: true },
    { path: '/:rest(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (!to.hash) return { top: 0 }
    settleOn(to.hash.slice(1))
    return { el: to.hash, top: headerHeight() }
  },
})
