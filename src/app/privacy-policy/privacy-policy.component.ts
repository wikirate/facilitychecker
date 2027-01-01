import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MarkdownModule } from 'ngx-markdown';

@Component({
    selector: 'app-privacy-policy',
    imports: [MarkdownModule],
    templateUrl: './privacy-policy.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './privacy-policy.component.scss'
})
export class PrivacyPolicyComponent {

  currentLang: 'en' | 'de' = 'en'

  get markdownSrc(): string {
    return this.currentLang === 'en'
      ? 'assets/legal/privacy-policy.md'
      : 'assets/legal/privacy-policy-de.md';
  }

  get linkLabel(): string {
    return this.currentLang === 'en' ? 'In Deutsch' : 'In English';
  }

  get policyTitle(): string {
    return this.currentLang === 'en' ? 'Privacy Policy' : 'Datenschutzerklärung';
  }
  
  toggleLanguage(event: Event) {
    event.preventDefault();
    this.currentLang = this.currentLang === 'en' ? 'de' : 'en';
  }
}
