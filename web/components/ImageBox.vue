<script setup>
import { computed, ref, shallowRef } from 'vue'

// 看大圖。給一組圖片就有上一張、下一張；plain 是整張一次看完（證書），不用在裡面捲動
const props = defineProps({ images: { type: Array, required: true }, plain: Boolean })
const dialog = ref(null)
const pane = ref(null)
const list = shallowRef([])
const at = ref(0)
const now = computed(() => list.value[at.value])

function show(i) {
  at.value = (i + list.value.length) % list.value.length
  if (pane.value) pane.value.scrollTop = 0
}
/** 打開某一張；images 可以只給目前看得到的那幾張 */
function open(image, images = props.images) {
  list.value = images
  show(images.indexOf(image))
  dialog.value.showModal()
}
function onKey(event) {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
  if (step && list.value.length > 1) show(at.value + step)
}
const close = () => dialog.value.close()
defineExpose({ open })
</script>

<template>
  <dialog
    ref="dialog"
    class="cp-box"
    :class="{ 'cert-box': plain }"
    aria-label="看大圖"
    @click.self="close"
    @keydown="onKey"
  >
    <div ref="pane" class="pic"><img v-if="now" :src="now.full" :alt="now.alt ?? now.title" /></div>
    <div class="cap">
      <div>
        <h3>{{ now?.title }}</h3>
        <p v-if="!plain">{{ now?.note }}</p>
      </div>
      <template v-if="!plain">
        <button type="button" aria-label="上一張" @click="show(at - 1)">←</button>
        <button type="button" aria-label="下一張" @click="show(at + 1)">→</button>
      </template>
      <button type="button" aria-label="關閉" @click="close">✕</button>
    </div>
  </dialog>
</template>

<style src="./ImageBox.css"></style>
