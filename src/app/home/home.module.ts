import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzOutletModule } from 'ng-zorro-antd/core/outlet';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzModalModule } from 'ng-zorro-antd/modal';

import { TodaysTaskComponent } from './components/todays-task/todays-task.component';
import { ModalComponentsModule } from '../shared/components/modal-components.module';

const routes: Routes = [
  {
    path: '',
    component: TodaysTaskComponent
  }
];

@NgModule({
  declarations: [
    TodaysTaskComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    FormsModule,
    ReactiveFormsModule,
    NzSpinModule,
    NzTableModule,
    NzSelectModule,
    NzCheckboxModule,
    NzTagModule,
    NzIconModule,
    NzButtonModule,
    NzAvatarModule,
    NzEmptyModule,
    NzToolTipModule,
    NzOutletModule,
    NzFormModule,
    NzModalModule,
    ModalComponentsModule
  ]
})
export class HomeModule { } 