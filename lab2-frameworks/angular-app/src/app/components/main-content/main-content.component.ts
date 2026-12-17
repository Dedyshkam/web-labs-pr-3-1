import { Component, inject } from '@angular/core';
import { ContentService } from '../../services/content.service';

// Основний блок: показує заголовок і текст поточної сторінки
@Component({
  selector: 'app-main-content',
  template: `
    <main class="main">
      <h2>{{ content.currentPage().title }}</h2>
      <p>{{ content.currentPage().text }}</p>
    </main>
  `,
})
export class MainContentComponent {
  protected readonly content = inject(ContentService);
}
