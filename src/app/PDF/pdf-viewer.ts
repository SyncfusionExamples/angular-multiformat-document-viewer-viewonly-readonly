import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from '@syncfusion/ej2-angular-buttons';
import {
  PdfViewerModule,
  MagnificationService,
  NavigationService,
  ToolbarService,
  TextSelectionService,
  DownloadStartEventArgs,
} from '@syncfusion/ej2-angular-pdfviewer';

@Component({
  selector: 'app-pdf-viewer',
  standalone: true,
  imports: [PdfViewerModule, ButtonModule, RouterLink],
  providers: [MagnificationService, NavigationService, ToolbarService, TextSelectionService],
  template: `
    <header class="viewer-header">
      <a ejs-button routerLink="/" cssClass="e-outline">&larr; Back</a>
      <h2>PDF Viewer (view-only)</h2>
    </header>
    <ejs-pdfviewer
      id="pdfViewer"
      [resourceUrl]="resourceUrl"
      [enableTextSelection]="false"
      [enableDownload]="false"
      [enablePrint]="false"
      [enableAnnotation]="false"
      [enableAnnotationToolbar]="false"
      [enableFormFields]="false"
      [enableFormDesigner]="false"
      [enableFormDesignerToolbar]="false"
      [enableCommentPanel]="false"
      [enableHandwrittenSignature]="false"
      (downloadStart)="onDownloadStart($event)"
      style="display: block; height: calc(100vh - 80px)">
    </ejs-pdfviewer>
  `,
  styleUrl: '../viewer.css',
})
export class PdfViewer {
  // Must be absolute: the viewer loads pdfium.js from inside a blob: Web Worker,
  // where relative URLs cannot be resolved.
  readonly resourceUrl = new URL('ej2-pdfviewer-lib', document.baseURI).href;

  onDownloadStart(args: DownloadStartEventArgs): void {
    args.cancel = true;
  }
}

