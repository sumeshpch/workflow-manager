import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { LayoutComponent } from './layout/components';

const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'home',
  },
  {
    path: 'home',
    component: LayoutComponent,
    loadChildren: () => import('./home/home.module').then(m => m.HomeModule)
  },
  {
    path: 'authentication',
    component: LayoutComponent,
    loadChildren: () => import('./authentication/authentication.module').then(m => m.AuthenticationModule)
  },
  {
    path: 'board',
    component: LayoutComponent,
    loadChildren: () => import('./board/board.module').then(m => m.BoardModule)
  },
  {
    path: 'roadmap',
    component: LayoutComponent,
    loadChildren: () => import('./work-in-progress/work-in-progress.module').then(m => m.WorkInProgressModule)
  },
  {
    path: 'code',
    component: LayoutComponent,
    loadChildren: () => import('./work-in-progress/work-in-progress.module').then(m => m.WorkInProgressModule)
  },
  {
    path: 'projects',
    component: LayoutComponent,
    loadChildren: () => import('./projects/projects.module').then(m => m.ProjectsModule)
  },
  {
    path: 'task-board',
    component: LayoutComponent,
    loadChildren: () => import('./work-in-progress/work-in-progress.module').then(m => m.WorkInProgressModule)
  },
  {
    path: 'shortcut',
    component: LayoutComponent,
    loadChildren: () => import('./work-in-progress/work-in-progress.module').then(m => m.WorkInProgressModule)
  },
  {
    path: 'settings',
    component: LayoutComponent,
    loadChildren: () => import('./work-in-progress/work-in-progress.module').then(m => m.WorkInProgressModule)
  },
  {
    path: 'generate-workflow',
    component: LayoutComponent,
    loadChildren: () => import('./workflow/workflow.module').then(m => m.WorkflowModule)
  },
  {
    path: '**',
    pathMatch: 'full',
    redirectTo: 'projects',
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {
}
