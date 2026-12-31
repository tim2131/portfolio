<script setup>
import profile from '../content/profile.js'
</script>

<template>
  <footer id="contact">
    <div class="wrap">
      <hr class="rule" />
      <div class="body">
        <div>
          <h2>有適合的機會嗎？</h2>
          <p class="lead">如果你的團隊重視設計，也重視最後做出來的品質，歡迎寫信給我。</p>
          <a class="btn" :href="'mailto:' + profile.email">{{ profile.email }}</a>
        </div>
        <ul class="links">
          <li v-for="link in profile.links" :key="link.label">
            <a :href="link.href" target="_blank" rel="noopener">{{ link.label }}</a>
          </li>
        </ul>
      </div>
      <p class="small bottom">
        © {{ new Date().getFullYear() }}
        {{ profile.nameZh }}　·　本站所有公司專案僅以文字陳述工作經歷，不含任何客戶之設計成果重製。
      </p>
    </div>
  </footer>
</template>

<style scoped src="./SiteFooter.css"></style>
