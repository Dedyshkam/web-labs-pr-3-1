import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// Спільні дані сайту (ідентичні за змістом з React і Angular для порівняння)
const PAGES = {
  home: {
    title: 'Головна',
    text: 'Vue — прогресивний JavaScript-фреймворк для створення інтерфейсів. Тут використано Composition API: стан описується через ref() і reactive(), логіка виноситься в Pinia-сховище.',
  },
  about: {
    title: 'Про нас',
    text: 'Vue створив Evan You, перший випуск — 2014 рік. Фреймворк легко підключається поступово: від окремого скрипта до повноцінного SPA.',
  },
  contacts: {
    title: 'Контакти',
    text: 'Зв’язатися з автором проєкту можна через електронну пошту або телефон, вказані нижче.',
  },
}


// Pinia store у стилі Composition API (setup-функція з ref та computed)
export const useContentStore = defineStore('content', () => {
  // ref: поточна сторінка
  const currentPage = ref('home')

  // computed: дані поточної сторінки; оновлюються автоматично
  const page = computed(() => PAGES[currentPage.value])

  // Список кнопок навігації
  const navItems = Object.entries(PAGES).map(([id, p]) => ({ id, title: p.title }))

  function setPage(id) {
    if (PAGES[id]) currentPage.value = id
  }

  return { currentPage, page, navItems, setPage }
})
