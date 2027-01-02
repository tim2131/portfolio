<script setup>
import '../styles/case.css' // 要比各區塊的樣式先載入
import { computed, ref, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import CaseBrand from '../components/case/CaseBrand.vue'
import CaseBrief from '../components/case/CaseBrief.vue'
import CaseDecisions from '../components/case/CaseDecisions.vue'
import CaseDiagrams from '../components/case/CaseDiagrams.vue'
import CaseIntro from '../components/case/CaseIntro.vue'
import CaseMore from '../components/case/CaseMore.vue'
import CaseShots from '../components/case/CaseShots.vue'
import ImageBox from '../components/ImageBox.vue'
import { findWork, nextWork } from '../content/works/index.js'
import { shot } from '../lib/case-image.js'

const props = defineProps({ slug: { type: String, required: true } })
const work = computed(() => findWork(props.slug))
if (!work.value) useRouter().replace('/')

// 整頁的圖都能點開，用左右鍵一路看下去。各區塊只負責排版，點了哪一張交給這裡
const box = ref(null)
const images = computed(() => {
  const { dir, title, decisions, diagrams, shots } = work.value
  return {
    decisions: decisions.map((d) => shot(dir, d.image, d.title, d.approach + d.detail + d.result)),
    diagrams: [...diagrams.flows, ...diagrams.roles].map((d) => ({ ...d, full: d.src, alt: `${title} ${d.title}` })),
    shots: shots.map((s) => ({ ...shot(dir, s.image, s.title, s.detail ?? s.text), text: s.text, who: s.who })),
  }
})
// 頁籤切換後，現在看得到的圖。用 shallowRef：ref 會把圖包一層，看大圖時就找不到是哪一張
const visible = shallowRef({})
watch(work, () => (visible.value = {})) // 換一件作品就從頭來
function open(image) {
  const { decisions, diagrams, shots } = images.value
  box.value.open(image, [...decisions, visible.value.diagram ?? diagrams[0], ...(visible.value.shots ?? shots)])
}
</script>

<template>
  <article v-if="work" :key="work.slug" class="cp">
    <CaseIntro :work="work" />
    <CaseBrief :brief="work.brief" />
    <CaseBrand v-if="work.brand" :brand="work.brand" />
    <CaseDecisions :decisions="work.decisions" :images="images.decisions" @open="open" />
    <CaseDiagrams
      :title="work.diagrams.title"
      :images="images.diagrams"
      @open="open"
      @change="visible.diagram = $event"
    />
    <section class="cp-sec">
      <div class="w">
        <CaseShots :images="images.shots" @open="open" @change="visible.shots = $event" />
        <CaseMore :work="work" :next="nextWork(work.slug)" />
      </div>
    </section>
    <ImageBox ref="box" :images="images.shots" />
  </article>
</template>
