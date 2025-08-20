import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';

import { CardEditComponent } from '../../projects/components/card-edit/card-edit.component';
import { AvatarModule } from './avatar/avatar.module';
import { SvgIconModule } from './svg-icon/svg-icon.module';

@NgModule({
  declarations: [
    CardEditComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NzModalModule,
    NzSelectModule,
    NzDatePickerModule,
    NzButtonModule,
    NzIconModule,
    AvatarModule,
    SvgIconModule
  ],
  exports: [
    CardEditComponent
  ]
})
export class ModalComponentsModule { } 