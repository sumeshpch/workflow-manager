import { CardTypesEnum } from '@app/core/enums';

export interface ChatField {
  id: string;
  inputFieldKey: string;
  timestamp: string;
}

export interface Card {
  id: string;
  ordinalId: number;
  stepNumber: number;
  title: string;
  type: CardTypesEnum;
  teamName?: string;
  teamId?: string;
  chatFieldsArray?: Array<ChatField>;
  projectId: string;
  workflowId: string;
  columnId: string;
  priority: string;
  assigneeId: string;
  reporterId: string;
  labels: Array<string>;
  description: string;
  environment: string;
  startDate: string;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface PartialCard {
  id: string;
  ordinalId?: number;
  stepNumber?: number;
  title?: string;
  type?: CardTypesEnum;
  teamName?: string;
  teamId?: string;
  chatFieldsArray?: Array<ChatField>;
  projectId?: string;
  workflowId?: string;
  columnId?: string;
  description?: string;
  environment?: string;
  priority?: string;
  assigneeId?: string;
  reporterId?: string;
  labels?: Array<string>;
  startDate?: string;
  dueDate?: string;
}
