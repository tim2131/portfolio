<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import { hallPlan } from '../content/hall.js'
import { line, stats } from '../content/record.js'
import { hallDoor } from '../lib/hall-door.js'
import { hasWebGL } from '../lib/webgl.js'

// 首頁最上面的 3D 展示廳。程式在 hall3d/，比較大，所以另外載入；人在下面看別的區塊時先不做，捲近了才開始。
// 跑不了 3D，或等了 10 秒還沒好，就整段不顯示，直接從介紹開始
const emit = defineEmits(['open-record'])
const PATIENCE = 10_000
const section = ref(null)
const shown = ref(hasWebGL())
let hall = null
let left = false
let ready = false
let watcher = null

// 只算看得到這個分頁的時間：在背景開分頁時瀏覽器會變慢，不能算失敗
function giveUpAfter(ms) {
  let timer = 0
  let start = 0
  const run = () => {
    if (document.hidden) {
      clearTimeout(timer)
      ms -= start ? Date.now() - start : 0
      start = 0
    } else if (!start) {
      start = Date.now()
      timer = setTimeout(() => !ready && keepPlace(() => (shown.value = false)), Math.max(0, ms))
    }
  }
  const stop = () => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', run)
  }
  document.addEventListener('visibilitychange', run)
  run()
  return stop
}
let stopWaiting = () => {}

// 這一段的高度變了，人在下面看別的區塊時一起移動同樣的距離，畫面才不會跳掉
async function keepPlace(change) {
  const next = section.value.nextElementSibling
  const before = next.getBoundingClientRect().top
  change()
  await nextTick()
  const moved = next.getBoundingClientRect().top - before
  if (before < innerHeight / 2 && Math.abs(moved) > 1) scrollBy({ top: moved, behavior: 'instant' })
}

// 等畫面停下來（從別頁跳到某一區時會先捲過去），再等這一段離畫面不到一個螢幕高
async function near() {
  for (let last = -1, i = 0; last !== scrollY && i < 20; i++) {
    last = scrollY
    await new Promise((done) => setTimeout(done, location.hash.includes('#', 1) ? 200 : 0))
  }
  await new Promise((done) => {
    watcher = new IntersectionObserver(([seen]) => seen.isIntersecting && done(), { rootMargin: '100% 0px' })
    if (section.value) watcher.observe(section.value)
  })
  watcher.disconnect()
}

onMounted(async () => {
  if (!shown.value) return
  await near()
  if (left) return
  stopWaiting = giveUpAfter(PATIENCE)
  const { loadHall } = await import('../hall3d/index.js')
  const data = { ...hallPlan(), record: { stats, line }, openRecord: () => emit('open-record') }
  const start = await loadHall(data)
  if (left) return
  // 太晚才好：人還在最上面就照樣打開，已經往下看了就不要突然多出一段
  if (!shown.value && scrollY > 100) return
  shown.value = true
  await nextTick()
  await keepPlace(() => (hall = start(section.value)))
  ready = true
  stopWaiting()
  if (!hall) return keepPlace(() => (shown.value = false))
  hallDoor.open = () => hall.toDoor()
})
onUnmounted(() => {
  left = true
  watcher?.disconnect()
  stopWaiting()
  hallDoor.open = null
  hall?.destroy()
})
</script>

<template>
  <section v-if="shown" ref="section" class="hall" aria-label="3D 作品展示廳">
    <p class="hall-loading">展廳開燈中</p>
  </section>
</template>

<style src="./HallSection.css"></style>
