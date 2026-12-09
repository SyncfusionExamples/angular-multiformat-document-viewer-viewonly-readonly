import { Routes } from '@angular/router';
import { Home } from './home/home';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'docx', loadComponent: () => import('./DOCX/docx-viewer').then((m) => m.DocxViewer) },
  { path: 'pptx', loadComponent: () => import('./PPT/ppt-viewer').then((m) => m.PptViewer) },
  { path: 'pdf', loadComponent: () => import('./PDF/pdf-viewer').then((m) => m.PdfViewer) },
  { path: '**', redirectTo: '' },
];
