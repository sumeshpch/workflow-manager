import { Component, OnInit, ViewContainerRef } from '@angular/core';

import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import * as fromStore from '@app/core/store';
import { Project } from '@app/core/interfaces';

@Component({
  selector: 'app-project-title',
  templateUrl: './project-title.component.html',
  styleUrl: './project-title.component.scss',
  standalone: false
})
export class ProjectTitleComponent implements OnInit {
  projects$!: Observable<Array<Project>>;
  
  constructor(
    private store: Store<fromStore.AppState>
  ) {
  }

  ngOnInit(): void {
    // this.store.dispatch(fromStore.getProjects());
    this.projects$ = this.store.pipe(
      select(fromStore.selectAllProjectsList),
      map(projects => projects.filter((project): project is Project => project !== undefined))
    );
  }
}
