<script setup>
import { line } from '../content/record.js'

// 作品清單最後一張：帶到下面的完整清單，四類全部打開
defineEmits(['open'])
</script>

<template>
  <RouterLink to="/#record" class="card anchor" @click="$emit('open')">
    <div class="body">
      <p class="eyebrow">實績</p>
      <h3>參與專案全紀錄</h3>
      <p class="sum">{{ line }}</p>
      <span class="go">看完整清單 ↓</span>
    </div>
  </RouterLink>
</template>

<style scoped src="./WorkCard.css"></style>
