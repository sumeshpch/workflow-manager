import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { Project, Card } from '@app/core/interfaces';
import { CardTypesEnum } from '@app/core/enums';
import { WorkflowService } from './workflow.service';
import { UserService } from './user.service';
import { nanoid } from 'nanoid';

@Injectable({
  providedIn: 'root'
})
export class VertexService {

  constructor(
    private http: HttpClient,
    private workflowService: WorkflowService,
    private router: Router,
    private userService: UserService
  ) {}

  generateWorkflow(prompt: string): Observable<any> {
    return this.http.post(`${environment.geminiEndpoint}/workflow`, {
      message: prompt,
      language: 'english'
    }).pipe(
      map((response: any) => {
        const workflow = response.workflow || {};

        this.saveWorkflow(workflow.response, prompt);
        const enquiryId = workflow.response.enquiry_id;
        // const title = (workflow.details.explanation).replace('JSON response', 'Response');
        // let formattedContent = `
        //   <div class="workflow-content" id="${enquiryId}">
        //     <h1 class="section-title">${title}</h1>
        //     <div class="suggestions">
        //       ${Object.entries(workflow.details.suggestions).map(([_, suggestion]) => 
        //         `<p class="suggestion"><i>${suggestion}</i></p>`
        //       ).join('')}
        //     </div>
            
        //     <h1 class="sub-title">Basic Requirements</h1>
        //     <ul class="requirements-list">
        //       ${Object.entries(workflow.response.enquiry_details.requirements).map(([_, requirement]) => {
        //         const req = requirement as { step_name: string; details: string };
        //         return `
        //           <li class="requirement-item">
        //             <strong class="requirement-title">${req.step_name}:</strong>
        //             <span class="requirement-detail">${req.details}</span>
        //           </li>
        //         `;
        //       }).join('')}
        //     </ul>

        //     <h1 class="sub-title">Teams</h1>
        //     <ul class="teams-list">
        //       ${Object.entries(workflow.response.workflow_details.teams).map(([_, teamDetails]) => {
        //         const team = teamDetails as { team_name: string; roles: Array<{ role_name: string; steps: Record<string, any> }> };
        //         return `
        //           <li class="team-item">
        //             <div class="team-header">
        //               <strong class="team-name">${team.team_name}:</strong>
        //               <span class="team-role">${team.roles[0].role_name}</span>
        //             </div>
        //             <ul class="steps-list">
        //               ${Object.entries(team.roles[0]?.steps || {}).map(([_, step]) => `
        //                 <li class="step-item">
        //                   <strong class="step-title">${step.action_name || 'Step'}:</strong>
        //                   <span class="step-detail">${step.hint || ''}</span>
        //                 </li>
        //               `).join('')}
        //             </ul>
        //           </li>
        //         `;
        //       }).join('')}
        //     </ul>
        //   </div>
        // `;
        
        return {
          projectId: localStorage.getItem('projectId'),
          workflowId: localStorage.getItem('workflowId'),
          enquiry_id: enquiryId
        };
      }),
      catchError((error) => {
        console.error('Error in workflow generation:', error);
        return throwError(() => error);
      })
    );
  }

  saveWorkflow(workflow: any, prompt: string): void {
    const projectId = nanoid();
    const workflowId = nanoid();
    localStorage.setItem('workflowId', workflowId);
    localStorage.setItem('projectId', projectId);

    const project = {
      id: projectId,
      workflow_id: workflowId,
      title: workflow.enquiry_details.client_info.enquiry_name,
      description: workflow.enquiry_details.client_info.enquiry_description,
      status: 'active',
      priority: 'low',
      assigneeId: [],
      reporterId: '0',
      labels: workflow.category,
      environment: 'development',
      startDate: new Date().toISOString(),
      dueDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as Project;

    const teams = workflow.workflow_details.teams.map((team: any) => {
      const teamId = nanoid();
      return {
        id: teamId,
        name: team.team_name,
        description: team.roles[0].role_name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        steps: Object.values(team.roles[0].steps || {}).map((step: any) => {
          const stepId = nanoid();
          return {
            id: stepId,
            projectId: projectId,
            workflowId: workflowId,
            teamId: teamId,
            teamName: team.team_name,
            title: step.action_name,
            description: step.hint,
            columnId: 'f35ae884-5f3d-11ec-bf63-0242ac130002',
            ordinalId: 0,
            stepNumber: step.stepNumber,
            priority: 'low',
            type: CardTypesEnum.TEAM,
            assigneeId: '0',
            reporterId: '0',
            environment: 'development',
            labels: [],
            startDate: new Date().toISOString(),
            dueDate: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          } as Card
        })
      }
    });

    const steps = workflow.enquiry_details.requirements.map((requirement: any) => {
      const stepId = nanoid();
      return {
        id: stepId,
        projectId: projectId,
        workflowId: workflowId,
        teamId: '0',
        teamName: 'Basic Requirement',
        title: requirement.step_name,
        description: requirement.details,
        columnId: 'f35ae884-5f3d-11ec-bf63-0242ac130002',
        ordinalId: 0,
        stepNumber: requirement.step_number,
        priority: 'low',
        type: CardTypesEnum.STORY,
        assigneeId: '0',
        reporterId: '0',
        environment: 'development',
        labels: [],
        startDate: new Date().toISOString(),
        dueDate: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as Card
    });
    const generatedWorkflow = {
      'project': project,
      'teams': teams,
      'steps': steps
    }

    localStorage.setItem('prompt', prompt);
    localStorage.setItem('generatedWorkflow', JSON.stringify(generatedWorkflow));
  }
} 