import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { sectionIds } from '../content/navigation.js'

/** 現在看到哪一區，頁首用來標出目前位置。案例頁一律算「作品」 */
export function useCurrentSection() {
  const route = useRoute()
  const current = ref('')
  let frame = 0
  let observer

  function find() {
    if (route.name === 'case') return 'work'
    const root = document.documentElement
    if (root.classList.contains('h3d-in')) return '' // 在展示廳裡頁首是收起來的，不用算
    if (scrollY > 0 && innerHeight + scrollY >= root.scrollHeight - 4) return 'contact'
    return (
      sectionIds.findLast((id) => document.getElementById(id)?.getBoundingClientRect().top <= innerHeight * 0.4) ?? ''
    )
  }
  const update = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0
      current.value = find()
    })
  }

  onMounted(() => {
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update, { passive: true })
    // 圖片、3D 展廳載入後頁面高度會變
    observer = new ResizeObserver(update)
    observer.observe(document.getElementById('main') ?? document.body)
  })
  onUnmounted(() => {
    removeEventListener('scroll', update)
    removeEventListener('resize', update)
    observer?.disconnect()
    cancelAnimationFrame(frame)
  })
  watch(() => route.fullPath, update)
  return current
}
