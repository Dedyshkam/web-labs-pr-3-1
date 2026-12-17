<script setup>
// Шапка з навігацією. Стан беремо зі сховища Pinia.
import { useContentStore } from '../stores/content.js'

const store = useContentStore()
</script>

<template>
  <header class="header">
    <h1>Vue: демо-сайт</h1>
    <nav>
      <button
        v-for="item in store.navItems"
        :key="item.id"
        type="button"
        :class="['nav-btn', { active: item.id === store.currentPage }]"
        @click="store.setPage(item.id)"
      >
        {{ item.title }}
      </button>
    </nav>
  </header>
</template>
