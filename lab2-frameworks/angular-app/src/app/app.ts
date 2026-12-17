import { Component, effect, inject } from '@angular/core';
import { HeaderComponent } from './components/header/header.component';
import { MainContentComponent } from './components/main-content/main-content.component';
import { FooterComponent } from './components/footer/footer.component';
import { ContentService } from './services/content.service';

// Кореневий компонент: збирає шапку, основний блок і підвал
@Component({
  selector: 'app-root',
  imports: [HeaderComponent, MainContentComponent, FooterComponent],
  template: `
    <div class="app">
      <app-header />
      <app-main-content />
      <app-footer />
    </div>
  `,
})
export class App {
  private readonly content = inject(ContentService);

  constructor() {
    // effect: при зміні сигналу currentPage оновлює заголовок вкладки
    effect(() => {
      document.title = `${this.content.currentPage().title} | Angular-демо`;
    });
  }
}
