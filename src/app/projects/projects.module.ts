import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzPopoverModule } from 'ng-zorro-antd/popover';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';

import { ProjectsComponent } from './components/projects/projects.component';
import { ProjectDetailsComponent } from './components/project-details/project-details.component';
import { TeamComponent } from './components/team/team.component';
import { AvatarModule } from '@app/shared/components/avatar/avatar.module';
import { SvgIconModule } from '@app/shared/components/svg-icon/svg-icon.module';
import { CardComponent } from './components/card/card.component';
import { CardStatusComponent } from './components/card-status/card-status.component';

import { PermissionsComponent } from './components/permissions/permissions.component';
import { ModalComponentsModule } from '../shared/components/modal-components.module';

const routes: Routes = [
  {
    path: '',
    component: ProjectsComponent,
  },
  {
    path: 'details',
    component: ProjectDetailsComponent,
  }
]

@NgModule({
  declarations: [
    ProjectsComponent,
    ProjectDetailsComponent,
    TeamComponent,
    CardComponent,
    CardStatusComponent,
    PermissionsComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    NzModalModule,
    NzSelectModule,
    NzDatePickerModule,
    NzButtonModule,
    NzIconModule,
    FormsModule,
    ReactiveFormsModule,
    AvatarModule,
    SvgIconModule,
    NzPopoverModule,
    NzCheckboxModule,
    ModalComponentsModule
  ]
})
export class ProjectsModule { }
