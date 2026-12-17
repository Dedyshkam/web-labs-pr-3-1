import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './style.css'
import App from './App.vue'

const app = createApp(App)
// Pinia — сховище стану (аналог глобального state для компонентів)
app.use(createPinia())
app.mount('#app')
