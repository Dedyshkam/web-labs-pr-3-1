import { Component, inject } from '@angular/core';
import { ContentService } from '../../services/content.service';

// Шапка з навігаційними кнопками
@Component({
  selector: 'app-header',
  template: `
    <header class="header">
      <h1>Angular: демо-сайт</h1>
      <nav>
        @for (item of content.navItems; track item.id) {
          <button
            type="button"
            class="nav-btn"
            [class.active]="item.id === content.currentPageId()"
            (click)="content.setPage(item.id)"
          >
            {{ item.title }}
          </button>
        }
      </nav>
    </header>
  `,
})
export class HeaderComponent {
  // inject() — отримуємо сервіс без конструктора
  protected readonly content = inject(ContentService);
}
