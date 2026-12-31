<script setup>
import { computed, ref, watch } from 'vue'
import TabBar from '../TabBar.vue'
import ZoomImage from './ZoomImage.vue'

// 主要畫面，可以依身分篩選
const ALL = '全部'
const props = defineProps({ images: { type: Array, required: true } })
const emit = defineEmits(['open', 'change'])
const roles = computed(() => [...new Set(props.images.map((image) => image.who))])
const role = ref(ALL)
const shown = computed(() => props.images.filter((image) => role.value === ALL || image.who === role.value))
watch(shown, () => emit('change', shown.value))
</script>

<template>
  <p class="k">主要畫面</p>
  <h2>不同身分會看到的畫面</h2>
  <TabBar v-if="roles.length > 1" v-model="role" :tabs="[ALL, ...roles]" label="依身分篩選" />
  <div v-else class="cp-gap" />
  <div class="cp-gal">
    <figure v-for="image in images" v-show="shown.includes(image)" :key="image.src">
      <ZoomImage
        :image="image"
        sizes="(max-width:560px) 94vw, (max-width:820px) 46vw, 384px"
        @open="emit('open', $event)"
      />
      <figcaption>
        <h3>{{ image.title }}</h3>
        <p class="s">{{ image.text }}</p>
      </figcaption>
    </figure>
  </div>
</template>
