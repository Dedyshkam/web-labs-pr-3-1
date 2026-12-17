import { Injectable, computed, signal } from '@angular/core';

export interface PageData {
  title: string;
  text: string;
}

// Спільні дані сайту (однакові за змістом у React, Angular і Vue)
const PAGES: Record<string, PageData> = {
  home: {
    title: 'Головна',
    text: 'Angular — повноцінний фреймворк від Google для побудови SPA. Він використовує компоненти, сервіси, dependency injection та TypeScript.',
  },
  about: {
    title: 'Про нас',
    text: 'Angular (спочатку AngularJS) розробляє команда Google. Сучасні версії працюють на сигналах (signals) і підтримують standalone-компоненти.',
  },
  contacts: {
    title: 'Контакти',
    text: 'Зв’язатися з автором проєкту можна через електронну пошту або телефон, вказані нижче.',
  },
};

// Сервіс зберігає стан навігації. Ін'єктується у будь-який компонент через inject().
@Injectable({ providedIn: 'root' })
export class ContentService {
  // Список кнопок навігації
  readonly navItems = Object.entries(PAGES).map(([id, page]) => ({ id, title: page.title }));

  // Signal: id поточної сторінки
  readonly currentPageId = signal<string>('home');

  // computed: дані поточної сторінки, перераховуються при зміні currentPageId
  readonly currentPage = computed<PageData>(() => PAGES[this.currentPageId()]);

  // Контакти для підвалу
  readonly contacts = {
    email: 'zhenia.pugach2019@gmail.com',
    phone: '+380 97 637 38 11',
  };

  setPage(id: string): void {
    if (PAGES[id]) {
      this.currentPageId.set(id);
    }
  }
}
