<script setup>
defineProps({ work: { type: Object, required: true } })
</script>

<template>
  <RouterLink :to="'/case/' + work.slug" class="card live">
    <div class="shot"><img :src="work.image" :alt="work.title" loading="lazy" /></div>
    <div class="body">
      <p class="eyebrow">{{ work.kicker }}</p>
      <h3>{{ work.title }}</h3>
      <p class="sum">{{ work.summary }}</p>
      <span class="go">看案例 →</span>
    </div>
  </RouterLink>
</template>

<style scoped src="./WorkCard.css"></style>
