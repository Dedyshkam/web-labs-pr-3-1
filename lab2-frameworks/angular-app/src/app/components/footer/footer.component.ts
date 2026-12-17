import { Component, inject } from '@angular/core';
import { ContentService } from '../../services/content.service';

// Підвал із контактами
@Component({
  selector: 'app-footer',
  template: `
    <footer class="footer">
      <p>
        Email: <a [href]="'mailto:' + content.contacts.email">{{ content.contacts.email }}</a>
        | Телефон: {{ content.contacts.phone }}
      </p>
      <p>&copy; 2024 Демо-сайт Angular</p>
    </footer>
  `,
})
export class FooterComponent {
  protected readonly content = inject(ContentService);
}
