<script setup>
import { ref } from 'vue'
import certificates from '../content/certificates.js'
import ImageBox from './ImageBox.vue'

const box = ref(null)
const images = certificates.map((cert) => ({ title: cert.name ?? cert.title, alt: cert.alt, full: cert.full }))
</script>

<template>
  <div class="certs">
    <article v-for="(cert, i) in certificates" :key="cert.title" class="cert">
      <button
        type="button"
        class="cert-im"
        :aria-label="'放大：' + images[i].title"
        @click="box.open(images[i], [images[i]])"
      >
        <img
          :src="cert.image"
          :width="cert.size[0]"
          :height="cert.size[1]"
          :alt="cert.alt"
          loading="lazy"
          decoding="async"
        />
      </button>
      <div>
        <p class="mono">{{ cert.issuer }}</p>
        <h3>{{ cert.title }}</h3>
        <p><b>學到</b>{{ cert.learned }}</p>
        <p><b>用在</b>{{ cert.used }}</p>
        <a
          :href="cert.link.href"
          :target="cert.link.external ? '_blank' : null"
          :rel="cert.link.external ? 'noopener' : null"
          >{{ cert.link.label }}</a
        >
      </div>
    </article>
    <ImageBox ref="box" :images="images" plain />
  </div>
</template>

<style src="./CertificateList.css"></style>
