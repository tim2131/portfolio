<script setup>
// 可以點開看大圖的圖
defineProps({
  image: { type: Object, required: true },
  sizes: { type: String, default: null },
  eager: Boolean,
})
defineEmits(['open'])
</script>

<template>
  <button type="button" class="cp-im" :aria-label="'放大：' + image.title" @click="$emit('open', image)">
    <img
      :src="image.src"
      :srcset="image.srcset"
      :sizes="sizes"
      :width="image.w"
      :height="image.h"
      :alt="image.alt ?? image.title"
      :loading="eager ? null : 'lazy'"
      decoding="async"
    />
  </button>
</template>
