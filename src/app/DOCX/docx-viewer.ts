import { Component, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from '@syncfusion/ej2-angular-buttons';
import {
  DocumentEditorContainerComponent,
  DocumentEditorContainerModule,
  RibbonService,
} from '@syncfusion/ej2-angular-documenteditor';
import { injectAllModules } from '@syncfusion/ej2-documenteditor/src/document-editor/all-modules';

// The library does not load the editor's core modules by default, and the container fails
// to render without them.
injectAllModules();

@Component({
  selector: 'app-docx-viewer',
  standalone: true,
  imports: [DocumentEditorContainerModule, ButtonModule, RouterLink],
  providers: [RibbonService],
  templateUrl: './docx-viewer.html',
  styleUrl: '../viewer.css',
})
export class DocxViewer {
  @ViewChild('documenteditorObj') container!: DocumentEditorContainerComponent;

  // Resolved against <base href>, so it works under /angular-multiformat-document-viewer/.
  // `ng serve` proxies /api to the local import server (proxy.conf.json) and server.mjs
  // proxies it in production (see server/README.md).
  readonly serviceUrl = new URL('api/documenteditor/', document.baseURI).href;

  // The file menu only offers "Open".
  readonly fileMenuItems = ['Open'];

  // Starts with a blank document; the user opens their own file from the file menu.
  onCreated(): void {
    const editor = this.container.documentEditor;
    editor.enableContextMenu = false;
    editor.enableLocalPaste = false;
    editor.enablePrint = false;
    editor.enableSfdtExport = false;
    editor.enableWordExport = false;
    editor.enableTextExport = false;

    // Swallow every key press (Ctrl+S, Ctrl+P, Ctrl+C, typing, ...) before the editor acts on it.
    editor.keyDown = (args) => {
      args.event.preventDefault();
      args.isHandled = true;
    };
  }

  // Collapse any selection as soon as it is made, so there is nothing to copy or annotate.
  onSelectionChange(): void {
    const selection = this.container.documentEditor.selection;
    if (!selection.isEmpty) {
      selection.movePreviousPosition();
    }
  }
}
