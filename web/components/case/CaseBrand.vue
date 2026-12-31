<script setup>
import { brandImage } from '../../lib/case-image.js'

// LOGO 與標準字（有做品牌識別的作品才有）：完整組合 → 每個部分在說什麼 → 向量線稿
defineProps({ brand: { type: Object, required: true } })
</script>

<template>
  <section class="cp-sec cp-brand" :style="{ '--bg': brand.bg }">
    <div class="w">
      <p class="k">LOGO 與標準字</p>
      <h2>
        <span v-for="part in brand.title.split(/(?<=，)/)" :key="part">{{ part }}</span>
      </h2>
      <p class="m">{{ brand.lead }}</p>
      <div class="cp-lock">
        <img :src="brandImage(brand.mark.src)" :alt="brand.mark.alt" width="286" height="285" loading="lazy" />
        <img :src="brandImage(brand.word.src)" :alt="brand.word.alt" width="398" height="105" loading="lazy" />
        <span class="s">{{ brand.sign }}</span>
      </div>
      <div class="cp-glyphs">
        <figure v-for="part in brand.parts" :key="part.title">
          <div><img :src="brandImage(part.src)" :alt="part.title" width="100" height="105" loading="lazy" /></div>
          <figcaption>
            <h3>{{ part.title }}</h3>
            <p class="m">{{ part.text }}</p>
          </figcaption>
        </figure>
      </div>
      <figure class="cp-wire">
        <div>
          <img
            :src="brandImage(brand.mark.src + '-wire')"
            alt="標誌的向量線稿"
            width="286"
            height="285"
            loading="lazy"
          />
          <img
            :src="brandImage(brand.word.src + '-wire')"
            alt="標準字的向量線稿"
            width="398"
            height="105"
            loading="lazy"
          />
        </div>
        <figcaption class="s">{{ brand.wire }}</figcaption>
      </figure>
    </div>
  </section>
</template>

<style src="./CaseBrand.css"></style>
