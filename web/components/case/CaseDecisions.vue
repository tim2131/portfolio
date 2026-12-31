<script setup>
import ZoomImage from './ZoomImage.vue'

defineProps({ decisions: { type: Array, required: true }, images: { type: Array, required: true } })
defineEmits(['open'])
</script>

<template>
  <section class="cp-sec">
    <div class="w">
      <p class="k">設計決定</p>
      <h2>我做的三個關鍵決定</h2>
      <div v-for="(item, i) in decisions" :key="item.title" class="cp-dec">
        <ZoomImage
          :image="images[i]"
          sizes="(max-width:1080px) 94vw, 720px"
          :eager="i === 0"
          @open="$emit('open', $event)"
        />
        <div>
          <h3>
            <span class="k no">0{{ i + 1 }}</span
            >{{ item.title }}
          </h3>
          <dl>
            <dt>問題</dt>
            <dd>{{ item.problem }}</dd>
            <dt>做法</dt>
            <dd>
              <b>{{ item.approach }}</b>{{ item.detail }}
            </dd>
            <dt>結果</dt>
            <dd>{{ item.result }}</dd>
          </dl>
        </div>
      </div>
    </div>
  </section>
</template>
