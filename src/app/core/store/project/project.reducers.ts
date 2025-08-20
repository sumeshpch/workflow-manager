import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { Action, createFeatureSelector, createReducer, on } from '@ngrx/store';
import { immerOn } from 'ngrx-immer/store';

import { Project, Card } from '@app/core/interfaces';
import * as actions from './project.actions';

export interface ProjectState extends EntityState<Project> {
  selectedProjectId: string | null;
  loadingProjectIds: Array<string>;
  loadingProjects: boolean;
  error: string | null;
  teamCards: Array<Card>;
}

export const projectAdapter: EntityAdapter<Project> = createEntityAdapter<Project>();

const { selectAll } = projectAdapter.getSelectors();
const initialProjectState: ProjectState = projectAdapter.getInitialState({
  selectedProjectId: null,
  loadingProjectIds: [],
  loadingProjects: false,
  error: null,
  teamCards: []
});


const reducer = createReducer(
  initialProjectState,
  immerOn(actions.getProjects, (state) => {
    state.loadingProjects = true;
  }),
  on(actions.getProjectsSuccess, (state, { projects }) => projectAdapter.setAll(projects, {
    ...state,
    loadingProjects: false
  })),
  immerOn(actions.getProjectsError, (state, { error }) => {
    state.loadingProjects = false;
    state.error = error;
  }),

  on(actions.updateProject, (state, { partial }) => {
    const project = { ...state.entities[partial.id] };
    return projectAdapter.updateOne({
      id: partial.id,
      changes: {
        ...project,
        ...partial,
      }
    }, { ...state, loadingProjects: true });
  }),
  immerOn(actions.updateProjectSuccess, (state, { partial }) => {
    state.loadingProjects = false;
  }),
  immerOn(actions.updateProjectError, (state, { error }) => {
    state.loadingProjects = false;
    state.error = error;
  }),

  on(actions.createProject, (state, { project }) => {
    return projectAdapter.setAll([project ,...selectAll(state)], { ...state});
  }),
  on(actions.createProjectSuccess, (state, { project }) => {
    return projectAdapter.updateOne({
      id: project.id,
      changes: project
    }, { ...state, loadingProjectIds: state.loadingProjectIds.filter(id => id !== project.id) });
  }),
  immerOn(actions.createProjectError, (state, { error }) => {
    state.loadingProjects = false;
    state.error = error;
  }),

  immerOn(actions.setSelectedProjectId, (state, { id }) => {
    state.selectedProjectId = id;
  }),

  immerOn(actions.getProjectById, (state) => {
    state.loadingProjects = true;
  }),
  on(actions.getProjectByIdSuccess, (state, { project }) => projectAdapter.upsertOne(project, {
    ...state,
    loadingProjects: false
  })),
  immerOn(actions.getProjectByIdError, (state, { error }) => {
    state.loadingProjects = false;
    state.error = error;
  }),
);

export const projectReducer = (state: ProjectState | undefined, action: Action) => reducer(state, action);

export const selectProjectState = createFeatureSelector<ProjectState>('projects');
