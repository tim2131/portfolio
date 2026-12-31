import { createApp } from 'vue'
import App from './App.vue'
import router from './router.js'
import './lib/warm-up.js'
import './styles/palette.css'
import './styles/base.css'
import './styles/art-frame.css'

createApp(App).use(router).mount('#app')
