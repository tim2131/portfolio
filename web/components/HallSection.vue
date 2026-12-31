<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import { hallPlan } from '../content/hall.js'
import { line, stats } from '../content/record.js'
import { hallDoor } from '../lib/hall-door.js'
import { hasWebGL } from '../lib/webgl.js'

// 首頁最上面的 3D 展示廳。程式在 hall3d/，比較大，所以另外載入。
// 跑不了 3D，或等了 10 秒還沒好，就整段不顯示，直接從介紹開始
const emit = defineEmits(['open-record'])
const PATIENCE = 10_000
const section = ref(null)
const shown = ref(hasWebGL())
let hall = null
let left = false
let ready = false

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
      timer = setTimeout(() => !ready && (shown.value = false), Math.max(0, ms))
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

// 展廳放進來後這一段會長高很多。人已經在下面看別的區塊時，一起往下移同樣的距離，畫面才不會跳掉
function keepPlace(change) {
  const next = section.value.nextElementSibling
  const before = next.getBoundingClientRect().top
  const result = change()
  const grown = next.getBoundingClientRect().top - before
  if (before < innerHeight / 2 && grown > 0) scrollBy({ top: grown, behavior: 'instant' })
  return result
}

onMounted(async () => {
  if (!shown.value) return
  stopWaiting = giveUpAfter(PATIENCE)
  const { loadHall } = await import('../hall3d/index.js')
  const data = { ...hallPlan(), record: { stats, line }, openRecord: () => emit('open-record') }
  const start = await loadHall(data)
  if (left) return
  // 太晚才好：人還在最上面就照樣打開，已經往下看了就不要突然多出一段
  if (!shown.value && scrollY > 100) return
  shown.value = true
  await nextTick()
  hall = keepPlace(() => start(section.value))
  ready = true
  stopWaiting()
  shown.value = !!hall
  hallDoor.open = hall && (() => hall.toDoor())
})
onUnmounted(() => {
  left = true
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
