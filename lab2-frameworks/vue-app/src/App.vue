<script setup>
// Головний компонент: збирає шапку, основний блок і підвал.
import { watch } from 'vue'
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import { useContentStore } from './stores/content.js'

const store = useContentStore()

// watch: при зміні сторінки оновлює заголовок вкладки браузера
watch(
  () => store.currentPage,
  () => {
    document.title = `${store.page.title} | Vue-демо`
  },
  { immediate: true },
)
</script>

<template>
  <div class="app">
    <AppHeader />

    <main class="main">
      <h2>{{ store.page.title }}</h2>
      <p>{{ store.page.text }}</p>
    </main>

    <AppFooter />
  </div>
</template>

<style>
/* Стилі оформлено глобально у style.css */
</style>
