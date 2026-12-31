<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import profile from '../content/profile.js'
import { contact, sections } from '../content/navigation.js'
import { useCurrentSection } from '../lib/current-section.js'
import { hallDoor } from '../lib/hall-door.js'
import { jumpTo } from '../lib/jump.js'

// 展示廳（hall3d）裡收起、叫出頁首時會用到這裡的 .hd、.open、.burger、.brand
const solid = ref(false)
const open = ref(false)
const route = useRoute()
const current = useCurrentSection()

const onScroll = () => (solid.value = scrollY > 24)
const onKey = (event) => event.key === 'Escape' && (open.value = false)
const onResize = () => innerWidth > 900 && (open.value = false)

// 點名字：在首頁就回到展示廳大門；從案例頁回首頁，直接出現在大門，不要從頁面中間慢慢滑上去
function onBrand(event) {
  if (route.name === 'home') {
    event.preventDefault()
    event.stopPropagation()
    open.value = false
    hallDoor.open ? hallDoor.open() : jumpTo(0)
    return
  }
  const { style } = document.documentElement
  style.scrollBehavior = 'auto'
  setTimeout(() => (style.scrollBehavior = ''), 700)
}
const mark = (id) => ({
  'data-now': current.value === id ? '' : null,
  'aria-current': current.value === id ? 'location' : null,
})

onMounted(() => {
  onScroll()
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('keydown', onKey)
  addEventListener('resize', onResize)
})
onUnmounted(() => {
  removeEventListener('scroll', onScroll)
  removeEventListener('keydown', onKey)
  removeEventListener('resize', onResize)
  document.documentElement.classList.remove('menu-open')
})
watch(
  () => route.fullPath,
  () => (open.value = false),
)
watch(open, (on) => document.documentElement.classList.toggle('menu-open', on))
</script>

<template>
  <header class="hd" :class="{ solid: solid || open, open }">
    <div class="wrap inner">
      <RouterLink to="/" class="brand" @click.capture="onBrand">
        <img class="mark" src="brand/stag.svg?v=3" alt="" />
        <span class="zh">{{ profile.nameZh }}</span>
        <span class="en">{{ profile.nameEn }} — {{ profile.title }}</span>
      </RouterLink>
      <nav class="desk" aria-label="主要導覽">
        <RouterLink v-for="s in sections" :key="s.id" :to="'/#' + s.id" v-bind="mark(s.id)" @click="open = false">{{
          s.label
        }}</RouterLink>
      </nav>
      <RouterLink :to="'/#' + contact.id" class="cta desk" v-bind="mark(contact.id)" @click="open = false">{{
        contact.label
      }}</RouterLink>
      <button
        class="burger"
        type="button"
        aria-controls="mnav"
        :aria-expanded="open"
        :aria-label="open ? '關閉選單' : '開啟選單'"
        @click="open = !open"
      >
        <span class="bars" aria-hidden="true"><i /><i /><i /></span>
      </button>
    </div>
    <Transition name="drop">
      <nav v-show="open" id="mnav" class="mnav" aria-label="主要導覽（行動版）">
        <div class="wrap">
          <RouterLink
            v-for="(s, i) in sections"
            :key="s.id"
            :to="'/#' + s.id"
            class="mlink"
            v-bind="mark(s.id)"
            @click="open = false"
          >
            <span class="no mono">0{{ i + 1 }}</span>
            <span>{{ s.label }}</span>
          </RouterLink>
          <RouterLink :to="'/#' + contact.id" class="mcta" v-bind="mark(contact.id)" @click="open = false">
            聯絡我
          </RouterLink>
        </div>
      </nav>
    </Transition>
  </header>
  <Transition name="fade">
    <div v-show="open" class="scrim" aria-hidden="true" @click="open = false" />
  </Transition>
</template>

<style scoped src="./SiteHeader.css"></style>
