# Angular Multi-Format Document Viewer (POC)

A proof of concept that opens DOCX, PPTX and PDF files in view-only mode. It uses three Syncfusion Angular components: the Document Editor, the PPTX Editor and the PDF Viewer.

## Description and Purpose

Many applications need to show documents to users without letting them edit, copy, print or download the content. This sample shows how to configure each Syncfusion component so that it behaves as a viewer.

The app has a home page with three buttons. Each button opens a page for one file type:

| Route   | File type | Syncfusion component                                  | Page source                                              |
| ------- | --------- | ----------------------------------------------------- | -------------------------------------------------------- |
| `/docx` | DOCX      | Document Editor Container (`ejs-documenteditorcontainer`) | [docx-viewer.ts](src/app/DOCX/docx-viewer.ts), [docx-viewer.html](src/app/DOCX/docx-viewer.html) |
| `/pptx` | PPTX      | PPTX Editor (`ejs-pptxeditor`)                        | [ppt-viewer.ts](src/app/PPT/ppt-viewer.ts)               |
| `/pdf`  | PDF       | PDF Viewer (`ejs-pdfviewer`)                          | [pdf-viewer.ts](src/app/PDF/pdf-viewer.ts)               |

The Document Editor needs a server to convert Word files into SFDT, the JSON format it loads. This sample includes a small ASP.NET Core service for that, built on the Syncfusion Word Editor package (`Syncfusion.EJ2.WordEditor.AspNet.Core`). The PPTX and PDF pages run entirely in the browser.

## Features

### Home page and routing

The home page shows one button per file type. Each button navigates to its viewer. The viewer pages are loaded lazily, so the browser downloads a component only when the user opens its page. The buttons and the "Back" link use the Syncfusion Button (`ejs-button`).

Code: [home.ts](src/app/home/home.ts), [app.routes.ts](src/app/app.routes.ts)

```ts
{ path: 'docx', loadComponent: () => import('./DOCX/docx-viewer').then((m) => m.DocxViewer) },
{ path: 'pptx', loadComponent: () => import('./PPT/ppt-viewer').then((m) => m.PptViewer) },
{ path: 'pdf',  loadComponent: () => import('./PDF/pdf-viewer').then((m) => m.PdfViewer) },
```

### DOCX viewer (Document Editor)

The page shows the Document Editor Container with the Ribbon toolbar. It starts with a blank document, and the user opens a Word file from the File menu, which offers only **Open**.

The Document Editor reads files in SFDT format. When the user opens a `.docx` file, the editor sends it to the import service at `api/documenteditor/` (the `serviceUrl` property). The service returns the document as SFDT and the editor displays it.

Code: [docx-viewer.ts](src/app/DOCX/docx-viewer.ts), [docx-viewer.html](src/app/DOCX/docx-viewer.html)

```html
<ejs-documenteditorcontainer #documenteditorObj [enableToolbar]="true" toolbarMode="Ribbon"
    [fileMenuItems]="fileMenuItems" [serviceUrl]="serviceUrl" [restrictEditing]="true"
    (created)="onCreated()" (selectionChange)="onSelectionChange()">
</ejs-documenteditorcontainer>
```

The page makes the document read-only in these ways:

- **Restricted editing.** `[restrictEditing]="true"` puts the editor in read-only mode.
- **Disabled actions.** In the `created` event, the code turns off the context menu, local paste, printing, and SFDT, Word and text export (`enableContextMenu`, `enableLocalPaste`, `enablePrint`, `enableSfdtExport`, `enableWordExport`, `enableTextExport`).
- **Blocked keyboard.** The `keyDown` handler cancels every key press, so shortcuts such as Ctrl+S, Ctrl+P and Ctrl+C do nothing.
- **No selection.** The `selectionChange` handler collapses any selection as soon as it is made, so there is no text to copy.
- **Loaded modules.** `injectAllModules()` registers the editor's core modules. Without it the container does not render.

```ts
editor.keyDown = (args) => {
  args.event.preventDefault();
  args.isHandled = true;
};
```

### PPTX viewer (PPTX Editor)

The page shows the PPTX Editor with its toolbar, thumbnail view, magnification, slide navigation and slide show services. The user opens a presentation from the editor toolbar. Printing, download, copy and text selection are turned off through component properties:

Code: [ppt-viewer.ts](src/app/PPT/ppt-viewer.ts)

```html
<ejs-pptxeditor id="pptxEditor" [enablePrint]="false" [enableDownload]="false"
    [enableCopy]="false" [enableTextSelection]="false" (keyDown)="onKeyDown($event)">
</ejs-pptxeditor>
```

The `keyDown` event handler also blocks Ctrl/Cmd + C, S and P in the editor and the browser, so copy, save and print shortcuts have no effect.

### PDF viewer (PDF Viewer)

The page shows the PDF Viewer with the magnification, navigation, toolbar and text selection services. Every interactive feature is turned off through component properties, which leaves a viewer for reading only:

Code: [pdf-viewer.ts](src/app/PDF/pdf-viewer.ts)

```html
<ejs-pdfviewer id="pdfViewer" [resourceUrl]="resourceUrl"
    [enableTextSelection]="false" [enableDownload]="false" [enablePrint]="false"
    [enableAnnotation]="false" [enableAnnotationToolbar]="false"
    [enableFormFields]="false" [enableFormDesigner]="false" [enableFormDesignerToolbar]="false"
    [enableCommentPanel]="false" [enableHandwrittenSignature]="false"
    (downloadStart)="onDownloadStart($event)">
</ejs-pdfviewer>
```

- The `downloadStart` handler sets `args.cancel = true` as a second guard against downloads.
- `resourceUrl` points to the PDF Viewer's `ej2-pdfviewer-lib` folder. The build copies this folder from the `@syncfusion/ej2-pdfviewer` package into the output (see the `assets` setting in [angular.json](angular.json)). The URL is absolute because the viewer loads `pdfium.js` from a Web Worker, which cannot resolve relative URLs.

### Shared viewer styling

All three viewer pages share one header (a "Back" button and a title) and turn off text selection on the page. The page content is hidden when the browser prints.

Code: [viewer.css](src/app/viewer.css)

### Theme

The app uses the Syncfusion Tailwind 3 theme. [styles.css](src/styles.css) imports the theme files for the Button, Document Editor, Document Editor Container, PDF Viewer and PPTX Editor.

### DOCX import service

A small ASP.NET Core service converts Word files to SFDT. It exposes one endpoint:

`POST /api/documenteditor/Import` takes a multipart form with one file. It accepts `.docx`, `.doc`, `.rtf` and `.txt`, loads the file with `WordDocument.Load` from `Syncfusion.EJ2.DocumentEditor`, and returns the SFDT JSON. Other file types get a 400 response. Uploads are limited to 30 MB, and only `http://localhost:4200` may call the service.

Code: [server/Program.cs](server/Program.cs), [server/README.md](server/README.md)

## Folder Structure

```
Editor-app/
├── angular.json            Build settings: base path, PDF Viewer library asset, dev-server proxy
├── package.json            Dependencies and npm scripts
├── proxy.conf.json         Sends /api requests to the import service during ng serve
├── server.mjs              Node script that serves the production build (see "Run a production build")
├── public/
│   └── samples/            blank.pdf and blank.pptx sample files
├── server/                 DOCX import service (ASP.NET Core)
│   ├── Program.cs          The Import endpoint
│   ├── DocxImportServer.csproj
│   └── README.md
└── src/
    ├── index.html
    ├── main.ts             Starts the app
    ├── styles.css          Syncfusion theme imports
    └── app/
        ├── app.ts          Root component and Syncfusion license registration
        ├── app.config.ts   Router setup
        ├── app.routes.ts   Routes for /, /docx, /pptx and /pdf
        ├── viewer.css      Header and read-only styles shared by the viewers
        ├── home/           Home page
        ├── DOCX/           DOCX viewer (Document Editor Container)
        ├── PPT/            PPTX viewer (PPTX Editor)
        └── PDF/            PDF viewer (PDF Viewer)
```

## How to Run the Sample

### Prerequisites

- Node.js and npm
- .NET 8 SDK or later (only for the DOCX viewer)
- A Syncfusion license key. Without one, the components show a trial banner. See the [Syncfusion licensing documentation](https://ej2.syncfusion.com/angular/documentation/licensing/overview) for how to get a key.

### Steps

1. Install the packages:

   ```bash
   npm install
   ```

2. Register your license key. In [src/app/app.ts](src/app/app.ts), replace the `'License Key'` placeholder in `registerLicense('License Key')` with your key. Do not commit a real key to a shared repository.

3. Start the DOCX import service in a terminal. Skip this step if you only want to try the PPTX and PDF viewers.

   ```bash
   dotnet run --project server
   ```

   The service listens on `http://localhost:5000`. To remove the trial banner on the server side, set the `SYNCFUSION_LICENSE_KEY` environment variable before you start it.

4. Start the Angular app in a second terminal:

   ```bash
   npm start
   ```

5. Open `http://localhost:4200/angular-multiformat-document-viewer/`. The app is served under this base path, which is set as `baseHref` in [angular.json](angular.json). The dev server forwards `/api` requests to the import service through [proxy.conf.json](proxy.conf.json).

6. Choose a viewer on the home page, then open a file:
   - **DOCX:** File menu, then **Open**, then pick a `.docx` file.
   - **PPTX:** use the editor toolbar to open a `.pptx` file. [public/samples/blank.pptx](public/samples/blank.pptx) is a blank sample.
   - **PDF:** [public/samples/blank.pdf](public/samples/blank.pdf) is a blank sample.

### Run a production build

```bash
npm run build
npm run serve:prod
```

[server.mjs](server.mjs) serves the build output from `dist/editor-app/browser` under the base path and forwards `<base path>/api/*` to the import service. It uses these environment variables:

| Variable        | Default                                | Meaning                                              |
| --------------- | -------------------------------------- | ---------------------------------------------------- |
| `PORT`          | `8080`                                 | Port to listen on                                    |
| `BASE_PATH`     | `/angular-multiformat-document-viewer` | URL prefix. It must match `baseHref` in `angular.json` |
| `DOCX_API_URL`  | `http://localhost:5000`                | Where the import service runs                        |

Run the import service wherever you host the app, or the DOCX viewer cannot open files.

## Limitations

- The import service allows only `http://localhost:4200` as an origin. Change this in [server/Program.cs](server/Program.cs) before you host it elsewhere.
