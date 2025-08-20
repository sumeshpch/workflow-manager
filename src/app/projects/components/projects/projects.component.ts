import { Component, OnInit, ViewContainerRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Store, select } from '@ngrx/store';
import { Observable, from, of } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { Destroyable, takeUntilDestroyed } from '@app/shared/utils';
import { UserService } from '@app/core/services/user.service';

import { NzModalService } from 'ng-zorro-antd/modal';
import { NzModalRef } from 'ng-zorro-antd/modal/modal-ref';

// import { AddNewComponent } from '../add-new/add-new.component';
import * as fromStore from '@app/core/store';
import { Project } from '@app/core/interfaces';
import { User } from '@app/core/interfaces/user.interface';
@Component({
  selector: 'app-projects',
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss',
  standalone: false
})
export class ProjectsComponent implements OnInit {
  projects$!: Observable<Array<Project>>;
  projectsCount$!: Observable<number>;
  modalRef!: NzModalRef;
  currentUser$!: Observable<User | undefined>;

  constructor(
    private router: Router,
    private modal: NzModalService,
    private viewContainerRef: ViewContainerRef,
    private activatedRoute: ActivatedRoute,
    private store: Store<fromStore.AppState>,
    private userService: UserService
  ) { }

  ngOnInit(): void {
    this.store.dispatch(fromStore.getProjects());
    this.store.dispatch(fromStore.getUsers());
    this.projects$ = this.store.pipe(select(fromStore.selectAllProjectsList)).pipe(
      map(projects => projects.filter((project): project is Project => project !== undefined))
    );
    this.projects$.subscribe(projects => {
      localStorage.setItem('projects', JSON.stringify(projects));
    });
    this.projectsCount$ = this.projects$.pipe(map(projects => projects.length)) ?? 0;
    
    this.currentUser$ = from(this.userService.getUserFromLocalStorage()).pipe(
      map(user => user || undefined)
    );
    this.currentUser$.subscribe(user => {
      if (!user) {
        this.router.navigate(['/generate-workflow']);
      }
    });
  }

  onCreateClick(): void {
    this.router.navigate(['/generate-workflow']);
  }

  onProjectClick(id: string, workflowId: string): void {
    this.router.navigate(['/projects/details'], {queryParams: {projectId: id, workflowId: workflowId}});
  }

  getUserById(userId: string): Observable<User> {
    return this.store.pipe(
      select(fromStore.selectUserById(userId)),
      filter((user): user is User => user !== null && user !== undefined)
    );
  }

}
