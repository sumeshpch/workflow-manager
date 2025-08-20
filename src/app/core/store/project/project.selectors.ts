import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProjectState } from './project.reducers';

import { projectAdapter, selectProjectState } from './project.reducers';
import { allUsers } from '../user/user.selectors';

const {
  selectIds: selectProjectIds,
  selectEntities: selectProjectEntities,
  selectAll: selectAllProjects,
  selectTotal: selectTotalProjects,
} = projectAdapter.getSelectors();

export const selectAllProjectsList = createSelector(
  selectProjectState,
  (state: ProjectState) => Object.values(state.entities)
);

export const selectAllProjectEntities = createSelector(
  selectProjectState,
  (state: ProjectState) => state.entities
);

export const selectProjectLoading = createSelector(
  selectProjectState,
  state => state.loadingProjects
);

export const selectProjectsLoading = createSelector(
  selectProjectLoading,
  (loadingProjects) => loadingProjects
);

export const selectSelectedProjectId = createSelector(
  selectProjectState,
  (state: ProjectState) => state.selectedProjectId
);

export const selectSelectedProject = createSelector(
  selectProjectState,
  selectSelectedProjectId,
  (state: ProjectState, selectedId: string | null) => selectedId ? state.entities[selectedId] : null
);
