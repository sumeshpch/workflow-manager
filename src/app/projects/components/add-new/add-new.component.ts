import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import * as fromStore from '@app/core/store';
import { Project } from '@app/core/interfaces';

@Component({
  selector: 'app-add-new',
  templateUrl: './add-new.component.html',
  styleUrl: './add-new.component.scss',
  standalone: false
})

export class AddNewComponent {
  constructor(
    private router: Router,
    private store: Store<fromStore.AppState>
  ) {}

  title: string = '';
  description: string = '';

  addProject() {
    const project: Project = {
      id: Date.now().toString(),
      workflow_id: Date.now().toString(),
      title: this.title,
      description: this.description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      priority: 'low',
      assigneeId: '0',
      reporterId: '0',
      labels: [],
      environment: 'development',
      startDate: new Date().toISOString(),
      dueDate: new Date().toISOString()
    };
    this.store.dispatch(fromStore.createProject({ project }));
    this.closeModal();
  }

  closeModal(): void {
    this.router.navigate(['/projects']);
  }
}
