# Лабораторна робота №2. Порівняння фреймворків: React, Angular, Vue

**Студент:** Пугач Євгеній Сергійович
**Група:** ПР-3-1
**Викладач:** Віталій Віталійович Поляков

---

## 1. Мета

Ознайомитися з фреймворками React, Angular і Vue, створити однаковий демо-сайт у кожному з них та порівняти їх підходи до компонентів, стану, навігації та структури проєкту.

## 2. Хід роботи

Створено три окремі проєкти:

| Проєкт | Інструмент створення | Версії (з `package.json`) |
|---|---|---|
| `react-app/` | Vite, шаблон `react` | React 19, Vite 8 |
| `angular-app/` | Angular CLI (`ng new`) | Angular 22 (`@angular/core` 22.x) |
| `vue-app/` | Vite, шаблон `vue` | Vue 3.5, Pinia 4, Vite 8 |

У кожному проєкті реалізовано однакову структуру:

- **Шапка** (`header`) з назвою демо-сайту і трьома кнопками: «Головна», «Про нас», «Контакти». Активна кнопка підсвічується.
- **Основний блок** з заголовком і коротким описом фреймворку. Текст змінюється при натисканні кнопок навігації.
- **Підвал** (`footer`) з email і телефоном автора.
- **CSS** з окремими стилями для шапки, навігації, основного блоку, підвалу та медіа-запитом `max-width: 600px`.
- Заголовок вкладки браузера змінюється відповідно до активної сторінки.

### 2.1. React (`react-app/`)

- Стан поточної сторінки: `useState('home')`.
- `useEffect` з масивом залежностей `[currentPage]` оновлює `document.title`.
- Компоненти: `App.jsx` (стан і композиція), `components/Header.jsx` (кнопки через `props`), `components/Footer.jsx`.
- Спільні дані сторінок і контактів винесені в `data.js`.

### 2.2. Angular (`angular-app/`)

- Сервіс `services/content.service.ts` (`@Injectable({ providedIn: 'root' })`) зберігає стан навігації у `signal` і обчислює поточну сторінку через `computed`.
- Компоненти: `HeaderComponent`, `MainContentComponent`, `FooterComponent`. Сервіс отримується через `inject(ContentService)`.
- Шаблони з керуючим синтаксисом `@for`, прив'язка класу `[class.active]`.
- `effect()` у кореневому компоненті `App` оновлює заголовок вкладки.
- Стилі зберігаються у глобальному `src/styles.css`.
- Файли `app.spec.ts` і `app.css` із шаблону CLI видалено, оскільки тести не були частиною завдання.

### 2.3. Vue (`vue-app/`)

- Pinia-сховище `stores/content.js` написано у стилі Composition API (`defineStore` з setup-функцією): `ref` для поточної сторінки, `computed` для даних сторінки, функція `setPage`.
- Компоненти: `AppHeader.vue`, `AppFooter.vue`, `App.vue`. Використано `<script setup>`, `v-for`, `:class`, `@click`.
- `watch(..., { immediate: true })` в `App.vue` оновлює заголовок вкладки.
- Примітка: в умові лабораторної згадано Vuex, а в завданні Pinia або `reactive`/`ref`. Обрано **Pinia**.

## 3. Ключові фрагменти коду

**React: useState і useEffect** (`react-app/src/App.jsx`):

```jsx
const [currentPage, setCurrentPage] = useState('home')

useEffect(() => {
  document.title = `${PAGES[currentPage].title} | React-демо`
}, [currentPage])
```

**Angular: сервіс із signal і computed** (`angular-app/src/app/services/content.service.ts`):

```ts
readonly currentPageId = signal<string>('home');
readonly currentPage = computed<PageData>(() => PAGES[this.currentPageId()]);

setPage(id: string): void {
  if (PAGES[id]) this.currentPageId.set(id);
}
```

**Vue: Pinia-сховище в стилі Composition API** (`vue-app/src/stores/content.js`):

```js
export const useContentStore = defineStore('content', () => {
  const currentPage = ref('home')
  const page = computed(() => PAGES[currentPage.value])

  function setPage(id) {
    if (PAGES[id]) currentPage.value = id
  }

  return { currentPage, page, navItems, setPage }
})
```

Повний код: папки `react-app/src`, `angular-app/src/app`, `vue-app/src`.

## 4. Результати тестування

Середовище: Node.js v24.16.0, npm 11.13.0.

**Збірка (`npm run build` / `ng build`):**

```
react-app   -> vite build: ✓ built in 427ms (dist/assets/index-*.js 220.40 kB, gzip 69.27 kB)
vue-app     -> vite build: ✓ built in 499ms (dist/assets/index-*.js 72.76 kB, gzip 28.94 kB)
angular-app -> ng build: Application bundle generation complete [9.870 s]
               Initial total 121.68 kB (transfer 37.07 kB)
```

Помилок збірки немає.

**Запуск dev-серверів і перевірка в браузері (вбудований браузер):**

| Проєкт | URL | Заголовок h2 на старті | Після «Про нас» | Після «Контакти» | Заголовок вкладки |
|---|---|---|---|---|---|
| React | http://127.0.0.1:5173 | Головна | Про нас | Контакти | «Про нас \| React-демо» |
| Vue | http://127.0.0.1:5174 | Головна | Про нас | Контакти | «Про нас \| Vue-демо» |
| Angular | http://127.0.0.1:4200 | Головна | Про нас | Контакти | «Про нас \| Angular-демо» |

У всіх трьох кнопки навігації відображаються в очікуваному порядку, активна кнопка змінюється, підвал містить контакти.

**Не перевірено:** вигляд на мобільному пристрої (медіа-запит перевірено лише за кодом); скриншоти не створювались, бо в завданні їх не вимагалось.

## 5. Порівняльна таблиця

| Критерій | React | Angular | Vue |
|---|---|---|---|
| Тип | бібліотека для UI | повноцінний фреймворк | прогресивний фреймворк |
| Мова | JavaScript / JSX (або TS) | TypeScript | JavaScript / SFC (`.vue`) |
| Шаблони | JSX (JS-вирази в розмітці) | HTML з `@for`, `@if`, біндингами | HTML-шаблони з `v-for`, `v-if`, `:attr`, `@event` |
| Стан | `useState` | `signal`, `computed` | `ref`, `computed`, Pinia |
| Побічні ефекти | `useEffect` | `effect()` | `watch`, `watchEffect` |
| Спільна логіка | кастомні хуки, props | сервіси з `providedIn: 'root'` і DI | Pinia-сховища або composables |
| Структура за замовчуванням | мінімальна, структуру задає розробник | жорстка: модулі, компоненти, сервіси, конфіг | середня, близька до React за гнучкістю |
| Розмір збірки (main bundle, gzip) | 69.27 kB (React + ReactDOM) | ~36 kB (разом з рантаймом) | 28.94 kB |
| Криві навчання | низька для базового використання | найвища | низька |
| Інструмент створення | Vite | Angular CLI | Vite |

*Розміри збірок взято з виводу build-команд. Вони залежать від конфігурації і версій, тому це орієнтир, а не точне порівняння.*

## 6. Висновки

- **React** дає найбільшу свободу: стан, навігація і структура реалізуються вручну. Для невеликого демо-сайту це швидко, але на більшому проєкті потрібні власні домовленості щодо структури.
- **Angular** має найбільше «з коробки»: DI, сервіси, сигнали, CLI-генератори. Для цього завдання він потребував найбільше файлів і конфігурації (`angular.json`, `tsconfig`), зате структура проєкту найбільш передбачувана.
- **Vue** найпростіший для читання: шаблон, логіка і стилі розділені в `.vue`-файлі. Pinia дає зручне сховище, яке легко тестувати.
- Спільною рисою всіх трьох є реактивність: зміна стану автоматично оновлює DOM, тому навігація реалізована без ручних маніпуляцій з DOM.

**Труднощі:**
- Щоб створити проєкт Angular без інтерактивних запитань, використано прапорці `--defaults --skip-install --style=css --ssr=false --routing=false`.
- У тексті завдання для Vue згадано Vuex, а в іншій частині завдання Pinia або `ref`/`reactive`. Використано Pinia.
- У компонента шапки Angular було підключено `styleUrl` на глобальний `styles.css`. Це призвело б до інкапсуляції стилів, тому прибрано і залишено глобальні стилі.

## 7. Як запустити

```powershell
cd react-app
npm install
npm run dev        # http://localhost:5173

cd ..\vue-app
npm install
npm run dev        # http://localhost:5173 (або наступний вільний порт)

cd ..\angular-app
npm install
npm start          # http://localhost:4200
```

Примітка: папки `node_modules` і `dist` не включено в архів, їх створює `npm install` і `npm run build`.

## Мої враження

**React.** Мені сподобалось, що стан і ефекти видно прямо в компоненті: з `useState` і `useEffect` одразу зрозуміло, що відбувається на сторінці. Складніше було з масивом залежностей, довго не міг зрозуміти, чому ефект запускається знову. Навігацію в демо-проєкті я зробив швидко, а структуру папок і маршрутизацію довелося продумувати самому, бо React цього не пропонує.

**Angular.** Angular сподобався тим, що структура проєкту зрозуміла з першого кроку: компоненти, сервіси і CLI працюють однаково в усьому проєкті. Для простої навігації файлів вийшло більше, ніж у React чи Vue, і це помітно. Сигнали спочатку здавались незвичними, але після кількох спроб стало зрозуміло, як `computed` і `effect` пов'язані з `signal`.

**Vue.** Vue найприємніше читати: шаблон, логіка і стилі лежать в одному файлі, і не треба перемикатися між ними. Pinia зрозуміла, бо сховище пишеться як звичайна функція з `ref`. Найбільше часу забрало правильне розкладання папок, а не сам код.
