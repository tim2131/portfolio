<script setup>
import { computed } from 'vue'
import { prototypeUrl } from '../../lib/figma.js'

const props = defineProps({ work: { type: Object, required: true } })
const links = computed(() => {
  const { site, admin, figma, proposal } = props.work.links
  return [
    { label: '試用上線網站 ↗', href: site },
    { label: '一鍵進後台 ↗', href: admin },
    { label: 'Figma 原型 ↗', href: prototypeUrl(props.work) },
    { label: '設計稿 ↗', href: figma },
    { label: '企劃書 PDF ↓', href: proposal },
  ].filter((link) => link.href)
})
// 逗號後面才換行，不會把一句話拆在奇怪的地方
const phrases = (text) => text.split(/(?<=，)/)
</script>

<template>
  <section class="cp-top">
    <div class="w">
      <div>
        <p class="k">{{ work.kicker }}</p>
        <h1>
          <span v-for="part in work.head" :key="part">{{ part }}</span>
        </h1>
        <p class="m">
          <b class="name">{{ work.title }}</b>　{{ work.lead }}
        </p>
        <p class="s cp-role"><b>我負責</b>{{ work.role }}</p>
        <div class="cp-facts">
          <div v-for="fact in work.facts" :key="fact.value">
            <b>{{ fact.value }}</b>
            <span class="s"
              ><i v-for="part in phrases(fact.label)" :key="part">{{ part }}</i></span
            >
          </div>
        </div>
        <div class="cp-acts">
          <a
            v-for="(link, i) in links"
            :key="link.label"
            :href="link.href"
            :class="{ on: i === 0 }"
            target="_blank"
            rel="noopener"
            >{{ link.label }}</a
          >
        </div>
      </div>
      <!-- 跟展示廳裡那幅畫同一張圖、同一款畫框，走進來時會接在一起（hall3d/transfer.js） -->
      <figure class="case-art">
        <div class="art-frame">
          <span class="g"
            ><span class="i"
              ><img
                :src="work.image"
                :alt="work.title + ' 主畫面'"
                width="1760"
                height="1100"
                decoding="async"
                fetchpriority="high" /></span
          ></span>
        </div>
      </figure>
    </div>
  </section>
</template>
