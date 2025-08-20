import { createAction, props } from '@ngrx/store';
import { Project, PartialProject, Card } from '@app/core/interfaces';

const ACTION_PREFIX = '[Projects]';

export const getProjects = createAction(
  `${ACTION_PREFIX} Get projects`,
);

export const getProjectsSuccess = createAction(
  `${ACTION_PREFIX} Get projects success`,
  props<{ projects: Array<Project> }>()
);

export const getProjectsError = createAction(
  `${ACTION_PREFIX} Get projects error`,
  props<{ error: string }>()
);

export const updateProject = createAction(
  `${ACTION_PREFIX} Update project`,
  props<{ partial: PartialProject }>()
);

export const updateProjectSuccess = createAction(
  `${ACTION_PREFIX} Update project success`,
  props<{ partial: PartialProject }>()
);

export const updateProjectError = createAction(
  `${ACTION_PREFIX} Update project error`,
  props<{ error: string }>()
);

export const createProject = createAction(
  `${ACTION_PREFIX} Create project`,
  props<{ project: Project }>()
);

export const createProjectSuccess = createAction(
  `${ACTION_PREFIX} Create project success`,
  props<{ project: Project }>()
);

export const createProjectError = createAction(
  `${ACTION_PREFIX} Create project error`,
  props<{ error: string }>()
);

export const setSelectedProjectId = createAction(
  `${ACTION_PREFIX} Set selected project`,
  props<{ id: string | null }>()
);

export const getProjectById = createAction(
  `${ACTION_PREFIX} Get project by id`,
  props<{ id: string }>()
);

export const getProjectByIdSuccess = createAction(
  `${ACTION_PREFIX} Get project by id success`,
  props<{ project: Project }>()
);

export const getProjectByIdError = createAction(
  `${ACTION_PREFIX} Get project by id error`,
  props<{ error: string }>()
);
