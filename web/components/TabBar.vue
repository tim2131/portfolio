<script setup>
import { ref } from 'vue'

const props = defineProps({ tabs: { type: Array, required: true }, label: { type: String, required: true } })
const current = defineModel({ type: String, required: true })
const buttons = ref([])

// 左右鍵切換
function move(step) {
  const next = (props.tabs.indexOf(current.value) + step + props.tabs.length) % props.tabs.length
  current.value = props.tabs[next]
  buttons.value[next].focus()
  buttons.value[next].scrollIntoView({ block: 'nearest', inline: 'center' })
}
</script>

<template>
  <div class="cp-tabs" role="tablist" :aria-label="label" @keydown.right="move(1)" @keydown.left="move(-1)">
    <button
      v-for="tab in tabs"
      ref="buttons"
      :key="tab"
      type="button"
      role="tab"
      :aria-selected="tab === current"
      :tabindex="tab === current ? 0 : -1"
      @click="current = tab"
    >
      {{ tab }}
    </button>
  </div>
</template>
