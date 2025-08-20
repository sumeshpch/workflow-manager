import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NzSpinModule } from 'ng-zorro-antd/spin';

import { GenerateComponent } from './components/chat/generate.component';

const routes: Routes = [
  {
    path: '',
    component: GenerateComponent
  }
];

@NgModule({
  declarations: [
    GenerateComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    FormsModule,
    ReactiveFormsModule,
    NzSpinModule
  ]
})
export class WorkflowModule { } 