import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from '@syncfusion/ej2-angular-buttons';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [ButtonModule],
  template: `
    <main class="home">
      <h1>Document Viewer</h1>
      <p>Select a file type to open it in view-only mode.</p>
      <div class="buttons">
        <button ejs-button cssClass="e-primary" (click)="open('docx')">DOCX Viewer</button>
        <button ejs-button cssClass="e-primary" (click)="open('pptx')">PPTX Viewer</button>
        <button ejs-button cssClass="e-primary" (click)="open('pdf')">PDF Viewer</button>
      </div>
    </main>
  `,
  styles: `
    .home { display: flex; flex-direction: column; align-items: center; gap: 1rem; padding-top: 6rem; }
    h1 { margin: 0; }
    p { margin: 0; }
    .buttons { display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center; }
  `,
})
export class Home {
  constructor(private readonly router: Router) {}

  open(route: 'docx' | 'pptx' | 'pdf'): void {
    this.router.navigate([route]);
  }
}
