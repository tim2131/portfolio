<script setup>
import { computed, ref, watch } from 'vue'
import TabBar from '../TabBar.vue'
import ZoomImage from './ZoomImage.vue'

// 流程、資訊架構、每種身分各一張圖，用頁籤切換
const props = defineProps({ title: { type: String, required: true }, images: { type: Array, required: true } })
const emit = defineEmits(['open', 'change'])
const tabs = computed(() => props.images.map((image) => image.title))
const tab = ref(tabs.value[0])
watch(tab, () =>
  emit(
    'change',
    props.images.find((image) => image.title === tab.value),
  ),
)
</script>

<template>
  <section class="cp-sec cp-arch">
    <div class="w">
      <p class="k">流程與架構</p>
      <h2>{{ title }}</h2>
      <TabBar v-model="tab" :tabs="tabs" label="流程與架構" />
      <div v-for="image in images" v-show="image.title === tab" :key="image.title" role="tabpanel">
        <p class="m">{{ image.note }}</p>
        <ZoomImage :image="image" :style="{ '--r': `${image.w}/${image.h}` }" @open="emit('open', $event)" />
      </div>
    </div>
  </section>
</template>
