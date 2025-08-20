import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';

import { catchError, filter, map, mergeMap, withLatestFrom } from 'rxjs/operators';
import { of, from } from 'rxjs';
import { select, Store } from '@ngrx/store';
import { nanoid } from 'nanoid';

import * as actions from './project.actions';

import { WorkflowService } from '../../services/workflow.service';
import { ProjectState } from './project.reducers';
import { selectSelectedProjectId } from './project.selectors';
import { Project, PartialProject } from '@app/core/interfaces';
import { selectCurrentUser } from '../user/user.selectors';

@Injectable()
export class ProjectEffects {
  getProjects$ = createEffect(() => this.actions$.pipe(
      ofType(actions.getProjects),
      mergeMap(() => from(this.workflowService.getBoardProjects()).pipe(
          map(projects => actions.getProjectsSuccess({ projects })),
          catchError((error) => of(actions.getProjectsError({ error })))
        )
    ))
  );

  createProject$ = createEffect(() => this.actions$.pipe(
      ofType(actions.createProject),
      withLatestFrom(this.store.pipe(select(selectSelectedProjectId)), this.store.pipe(select(selectCurrentUser))),
      mergeMap(([{ project }]) => this.workflowService.createProject(project, [], [])
        .pipe(
          map(_ => {
            const createdProject: Project = {
              ...project,
              id: nanoid(),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };

            return actions.createProjectSuccess({ project: createdProject });
          }),
          catchError((error) => of(actions.createProjectError({ error })))
        ))
    )
  );

  updateProject$ = createEffect(() => this.actions$.pipe(
      ofType(actions.updateProject),
      mergeMap(({ partial }) => this.workflowService.updateProject(partial)
        .pipe(
          map(_ => actions.updateProjectSuccess({ partial })),
          catchError((error) => of(actions.updateProjectError({ error })))
        ))
    )
  );

  getProjectById$ = createEffect(() => this.actions$.pipe(
      ofType(actions.getProjectById),
      mergeMap(({ id }) => from(this.workflowService.getProjectById(id)).pipe(
          map(project => {
            if (project) {
              return actions.getProjectByIdSuccess({ project });
            }
            return actions.getProjectByIdError({ error: 'Project not found' });
          }),
          catchError((error) => of(actions.getProjectByIdError({ error })))
        ))
    )
  );

  constructor(
    private actions$: Actions,
    private workflowService: WorkflowService,
    private store: Store<ProjectState>
  ) {
  }

}
