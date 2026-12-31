<script setup>
import { ref } from 'vue'
import { groups, units } from '../content/record.js'

// 第一類在電腦上先打開；從展示廳或「看完整清單」過來時全部打開
const opened = ref(groups.map((_, i) => i === 0 && innerWidth > 600))
const tables = groups.map((group) =>
  units(group.items).map((org) => ({ org, rows: group.items.filter((item) => item.org === org) })),
)
defineExpose({ openAll: () => (opened.value = groups.map(() => true)) })
</script>

<template>
  <div class="rec">
    <details
      v-for="(group, i) in groups"
      :key="group.group"
      class="rec-cat"
      :open="opened[i]"
      @toggle="opened[i] = $event.target.open"
    >
      <summary>
        <span class="no mono">0{{ i + 1 }}</span>
        <h3>{{ group.group }}</h3>
        <em class="mono">{{ group.items.length }} 件</em>
        <span class="nt">{{ group.note }}</span>
        <i aria-hidden="true" />
      </summary>
      <div class="rec-body">
        <div v-for="unit in tables[i]" :key="unit.org" class="rec-unit">
          <h4>{{ unit.org }}</h4>
          <ul>
            <li v-for="item in unit.rows" :key="item.name">
              <b>{{ item.name }}</b>
              <span>{{ item.role }}</span>
              <p>{{ item.scope }}</p>
            </li>
          </ul>
        </div>
      </div>
    </details>
  </div>
</template>

<style src="./RecordList.css"></style>
