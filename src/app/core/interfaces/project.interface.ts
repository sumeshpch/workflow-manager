export interface Project {
  id: string;
  workflow_id: string;
  title: string;
  status: string;
  priority: string;
  assigneeId: Array<string>;
  reporterId: string;
  labels: Array<string>;
  description: string;
  environment: string;
  startDate: string;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  teams?: Array<any> | [];
  userPrivilege?: any;
}

export interface PartialProject {
  id: string;
  workflow_id: string;
  title?: string;
  description?: string;
  status?: string;
  environment?: string;
  priority?: string;
  assigneeId?: Array<string>;
  reporterId?: string;
  labels?: Array<string>;
  startDate?: string;
  dueDate?: string;
  teams?: Array<any>;
  userPrivilege?: any;
}
