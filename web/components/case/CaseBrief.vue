<script setup>
defineProps({ brief: { type: Object, required: true } })
const parts = [
  { key: 'problem', label: '問題' },
  { key: 'approach', label: '做法' },
  { key: 'result', label: '結果' },
]
</script>

<template>
  <section class="cp-brief" aria-label="30 秒看懂">
    <div class="w">
      <div v-for="part in parts" :key="part.key">
        <p class="k">{{ part.label }}</p>
        <h3>{{ brief[part.key].title }}</h3>
        <p class="m">{{ brief[part.key].text }}</p>
      </div>
    </div>
  </section>
</template>
