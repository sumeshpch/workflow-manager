import { Component, OnInit } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { map } from 'rxjs/operators';
import { takeUntilDestroyed } from '@app/shared/utils';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable } from 'rxjs';

import * as fromStore from '../../../core/store';
import { Project } from '@app/core/interfaces/project.interface';

@Component({
    selector: 'app-board-heading',
    templateUrl: './board-heading.component.html',
    styleUrls: ['./board-heading.component.scss'],
    standalone: false
})
export class BoardHeadingComponent implements OnInit {

  contextMenuVisible: boolean = false;
  projectDropdownVisible: boolean = false;
  project!: Project | undefined | null;
  projects$!: Observable<Array<Project>>;
  projectId!: string;
  workflowId!: string;
  title: string = 'My board';

  constructor(
    private store: Store<fromStore.AppState>, 
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.store.dispatch(fromStore.getProjects());
    this.projects$ = this.store.pipe(
      select(fromStore.selectAllProjectsList),
      map(projects => projects.filter((project): project is Project => project !== undefined))
    );

    this.route.queryParams.pipe(
      map(params => params),
      takeUntilDestroyed(this)
    ).subscribe((params) => {
      this.projectId = params.projectId;
      this.workflowId = params.workflowId;
      this.store.dispatch(fromStore.getProjectById({ id: this.workflowId }));
      this.store.pipe(select(fromStore.selectAllProjectEntities)).subscribe(project => {
        this.title = project[this.projectId]?.title || 'My board';
      });
    });

    console.log('projects$', this.projects$);
  }

  onContextMenuClick(): void {
    this.contextMenuVisible = false;
  }

  onProjectSelect(project: Project): void {
    this.projectDropdownVisible = false;
    this.router.navigate(['/board'], {
      queryParams: {
        projectId: project.id,
        workflowId: project.workflow_id
      }
    });
  }
}
