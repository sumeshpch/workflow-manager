import { ActionReducerMap } from '@ngrx/store';

import { ColumnEffects, columnReducer, ColumnState } from './column';
import { CardEffects, cardReducer, CardState } from './card';
import { UserEffects, userReducer, UserState } from './user';
import { ProjectEffects, projectReducer, ProjectState } from './project';

export interface AppState {
  columns: ColumnState;
  cards: CardState;
  users: UserState;
  projects: ProjectState;
}

export const reducers: ActionReducerMap<AppState> = {
  columns: columnReducer,
  cards: cardReducer,
  users: userReducer,
  projects: projectReducer,
};

export const effects = [
  ColumnEffects,
  CardEffects,
  UserEffects,
  ProjectEffects,
];
