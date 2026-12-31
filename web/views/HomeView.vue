<script setup>
import { ref } from 'vue'
import CertificateList from '../components/CertificateList.vue'
import HallSection from '../components/HallSection.vue'
import RecordCard from '../components/RecordCard.vue'
import RecordList from '../components/RecordList.vue'
import WorkCard from '../components/WorkCard.vue'
import profile from '../content/profile.js'
import { stats } from '../content/record.js'
import { groups, works } from '../content/works/index.js'

const record = ref(null)
const openRecord = () => record.value.openAll()
const count = '零一二三四五六七八九十'[works.length] ?? works.length
</script>

<template>
  <HallSection @open-record="openRecord" />

  <section class="hero">
    <div class="wrap">
      <p class="eyebrow">{{ profile.title }} · {{ profile.tagline }}</p>
      <h1>
        <span class="nb">我設計教育機構</span><br /><span class="nb">與公部門的</span><span class="nb">數位系統</span>
      </h1>
      <p class="lead intro">{{ profile.intro }}</p>
      <dl class="focus">
        <div v-for="item in profile.focus" :key="item.label">
          <dt>{{ item.label }}</dt>
          <dd>{{ item.value }}</dd>
        </div>
      </dl>
    </div>
  </section>

  <hr class="rule" />
  <section id="work">
    <div class="wrap">
      <p class="eyebrow">01 — 作品</p>
      <h2>{{ count }}個案例</h2>
      <div class="cases">
        <template v-for="group in groups" :key="group.id">
          <div class="case-group">
            <span class="cg-l" aria-hidden="true">{{ group.letter }}</span>
            <h3>{{ group.label }}</h3>
            <p class="mono">{{ group.en }} · {{ group.works.length }} 件</p>
          </div>
          <WorkCard v-for="work in group.works" :key="work.slug" :work="work" />
        </template>
        <RecordCard @open="openRecord" />
      </div>
    </div>
  </section>

  <hr class="rule" />
  <section id="record">
    <div class="wrap">
      <p class="eyebrow">02 — 實績</p>
      <h2>做過的專案</h2>
      <p class="quiet">客戶不同，使用者卡住的地方卻很像：不知道進度到哪、下一步該找誰。</p>
      <ul class="stats">
        <li v-for="item in stats" :key="item.label">
          <span class="v mono">{{ item.value }}</span>
          <span class="k">{{ item.label }}</span>
        </li>
      </ul>
      <RecordList ref="record" />
      <p class="small note">
        因為簽有保密約定，單位名稱用代號，也不放畫面；專案內容和我負責的部分都照實列出。單位名稱可以在面試時說明。
      </p>
    </div>
  </section>

  <hr class="rule" />
  <section id="about">
    <div class="narrow">
      <p class="eyebrow">03 — 關於</p>
      <h2>我怎麼工作</h2>
      <p class="first">
        標案時程常常被壓縮，最先犧牲的通常是介面細節。我會寫前端，所以介面規範和主要元件由我自己做，上線時這些細節都還在。
      </p>
      <div class="pull">我畫 Figma，也寫 React，最在意設計稿做成網站後有沒有走樣。</div>
      <p>所以我畫稿時就會把各種狀態、例外情況和沒有資料的畫面一起想好，工程師接手時不用再回頭問。</p>
    </div>
  </section>

  <hr class="rule" />
  <section id="learn">
    <div class="wrap">
      <p class="eyebrow">04 — 學習與證書</p>
      <h2>學了什麼，用在哪裡</h2>
      <CertificateList />
    </div>
  </section>
</template>

<style scoped src="./HomeView.css"></style>
