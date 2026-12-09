import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from '@syncfusion/ej2-angular-buttons';
import {
  PptxEditorModule,
  ToolbarService,
  ThumbnailViewService,
  MagnificationService,
  NavigationService,
  SlideShowService,
  PrintService,
  PptxEditorKeyDownEventArgs,
} from '@syncfusion/ej2-angular-pptxeditor';

@Component({
  selector: 'app-ppt-viewer',
  standalone: true,
  imports: [PptxEditorModule, ButtonModule, RouterLink],
  providers: [
    ToolbarService,
    ThumbnailViewService,
    MagnificationService,
    NavigationService,
    SlideShowService,
    PrintService,
  ],
  template: `
    <header class="viewer-header">
      <a ejs-button routerLink="/" cssClass="e-outline">&larr; Back</a>
      <h2>PPTX Viewer (view-only)</h2>
    </header>
    <ejs-pptxeditor
      id="pptxEditor"
      height="calc(100vh - 48px)"
      [enablePrint]="false"
      [enableDownload]="false"
      [enableCopy]="false"
      [enableTextSelection]="false"
      (keyDown)="onKeyDown($event)">
    </ejs-pptxeditor>
  `,
  styleUrl: '../viewer.css',
})
export class PptViewer {

  // Block Ctrl/Cmd + C, S and P (copy, save, print) in the editor and the browser.
  onKeyDown(args: PptxEditorKeyDownEventArgs): void {
    const key = args.event.which || args.event.keyCode;
    const isCtrl = args.event.ctrlKey || args.event.metaKey || key === 17;
    if (isCtrl && (key === 67 || key === 83 || key === 80)) {
      args.isHandled = true;
      args.event.preventDefault();
    }
  }
}
