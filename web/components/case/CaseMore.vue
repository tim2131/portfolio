<script setup>
defineProps({ work: { type: Object, required: true }, next: { type: Object, required: true } })
</script>

<template>
  <details class="cp-more">
    <summary>更多說明：問題怎麼發生、顏色和元件的規則</summary>
    <div class="g">
      <div v-for="problem in work.problems" :key="problem.title">
        <h3>{{ problem.title }}</h3>
        <p class="m">{{ problem.text }}</p>
        <p class="s">{{ problem.cause }}</p>
      </div>
      <div class="full">
        <h3>{{ work.system.title }}</h3>
        <p class="m">{{ work.system.note }}</p>
      </div>
    </div>
  </details>
  <div class="cp-end">
    <div>
      <p class="k">工具</p>
      <p>{{ work.tools }}</p>
    </div>
    <div>
      <p class="k">期間</p>
      <p>{{ work.period }}</p>
    </div>
    <RouterLink :to="'/case/' + next.slug">
      <p class="k">下一件作品</p>
      <h3>{{ next.title }} →</h3>
    </RouterLink>
  </div>
  <p v-if="work.disclaimer" class="s note">{{ work.disclaimer }}</p>
  <div v-else class="note" />
</template>
