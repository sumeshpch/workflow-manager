import { Component, OnInit, ViewContainerRef, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzModalRef } from 'ng-zorro-antd/modal/modal-ref';
import { UserService } from '@app/core/services/user.service';
import { WorkflowService } from '@app/core/services/workflow.service';
import { SidebarService } from '@app/core/services/sidebar.service';
import { BehaviorSubject } from 'rxjs';

import { select, Store } from '@ngrx/store';
import { Observable, combineLatest } from 'rxjs';
import { map, distinctUntilChanged } from 'rxjs/operators';
import { takeUntilDestroyed } from '@app/shared/utils';

import * as fromStore from '@app/core/store';
import { Project, Card, User, Column } from '@app/core/interfaces';
import { CardDoneStatus } from '@app/core/constants/card-done-status';
import { EditTitleModalComponent } from '../edit-title-modal/edit-title-modal.component';

@Component({
  selector: 'app-project-details',
  templateUrl: './project-details.component.html',
  styleUrl: './project-details.component.scss',
  standalone: false
})
export class ProjectDetailsComponent implements OnInit {
  selectedProject$!: Observable<Project | undefined | null>;
  projects: Array<Project> = [];
  cards$!: Observable<Array<Card>>;
  users$!: Observable<Array<User>>;
  project!: Project | undefined | null;
  projectTeams: Record<string, any> = {};
  projectEssentialRequirements = {
    teamName: 'Essential Requirements',
    completed: 0,
    total: 0,
    progress: 0,
    cards: [] as Array<any>,
    avatars: [] as Array<any>
  };
  private titleSubject = new BehaviorSubject<string>('');
  title$ = this.titleSubject.asObservable();
  projectUsers: Array<User> = [];
  projectColumns: Array<Column> = [];
  projectId!: string;
  workflowId!: string;
  modalRef!: NzModalRef;
  columns$!: Observable<Array<Column>>;
  view: string = 'overview';
  openTabId: string = '1000';
  firstTeamId: string = '';
  completedCards = 0;
  totalCards = 0;
  progress = 0;
  workflowFromLocalStorage = false;
  projectDropdownVisible = false;
  editTitle: string = '';
  
  constructor(
    private router: Router,
    private modal: NzModalService,
    private viewContainerRef: ViewContainerRef,
    private activatedRoute: ActivatedRoute,
    private store: Store<fromStore.AppState>,
    private userService: UserService,
    private workflowService: WorkflowService,
    private sidebarService: SidebarService,
    private cdr: ChangeDetectorRef
  ) {
    this.store.dispatch(fromStore.getUsers());
    this.store.dispatch(fromStore.getColumns());
    this.store.pipe(select(fromStore.allUsers));
    this.store.pipe(select(fromStore.allColumns));
  }

  ngOnInit(): void {
    // this.store.dispatch(fromStore.getProjects());
    this.projects = localStorage.getItem('projects') ? JSON.parse(localStorage.getItem('projects') || '') : [];

    this.activatedRoute.queryParams.pipe(
      distinctUntilChanged(),
      takeUntilDestroyed(this)
    ).subscribe(params => {
      this.projectId = params.projectId;
      this.workflowId = params.workflowId;
      this.store.dispatch(fromStore.getProjectById({ id: this.workflowId }));
    });

    this.store.dispatch(fromStore.getCards());
    this.cards$ = this.store.pipe(select(fromStore.allCards));

    this.store.pipe(select(fromStore.selectAllProjectEntities)).subscribe(project => {
      this.project = project[this.projectId];
      this.titleSubject.next(this.project?.title || 'Select Project');
      // Clear previous teams
      this.projectTeams = {};
      this.firstTeamId = '';
      this.view = 'overview';
      
      if (this.project?.teams) {
        this.project.teams.forEach((team) => {
          if (this.firstTeamId === '') {
            this.firstTeamId = team.id;
          }
          this.projectTeams[team.id] = team;
        });
      }
      this.subscribeToCards();
      
      if (this.projectId === localStorage.getItem('projectId')) {
        this.workflowFromLocalStorage = true;
      }
    });
  }

  subscribeToCards() {
    this.cards$.subscribe(cards => {
      this.totalCards = cards.length;
      this.completedCards = cards.filter(card => card.columnId === CardDoneStatus).length;
      this.progress = this.totalCards > 0 ? Math.round((this.completedCards / this.totalCards) * 100) : 0;
      if (Object.keys(this.projectTeams).length === 0) {
        cards.forEach(card => {
          if (card.teamId && card.teamId !== '0') {
            this.projectTeams[card.teamId] = {
              id: card.teamId,
              teamName: {value: card.teamName}
            }
          }
        });
        for (const team of Object.values(this.projectTeams)) {
          if (this.firstTeamId === '') {
            this.firstTeamId = team.id;
            break;
          }
        }
      }
    });
  }

  saveWorkflow(): void {
    this.userService.getUserFromLocalStorage().then(user => {
      if (user?.id) {
        const workflow = localStorage.getItem('generatedWorkflow');
        if (workflow) {
          const workflowData = JSON.parse(workflow);
          this.workflowService.createProject(workflowData.project, workflowData.teams, workflowData.steps).subscribe({
            next: (response) => {
              this.router.navigate(['/projects']);
            }
          });
        }
      } else {
        localStorage.setItem('saveWorkflow', 'true');
        this.router.navigate(['/authentication/login']);
      }
    });
  }

  regenerateWorkflow(): void {
    this.router.navigate(['/generate-workflow']);
  }

  gotoBoard() {
    this.router.navigate(['/board'], {queryParams: {projectId: this.projectId, workflowId: this.workflowId}});
  }

  openTab(tabId: string, view: string) {
    this.openTabId = tabId;
    this.switchView(view);
  }

  switchView(view: string) {
    this.view = view;
  }

  onProjectSelect(project: Project): void {
    this.projectDropdownVisible = false;
    this.router.navigate(['/projects/details'], {
      queryParams: {
        projectId: project.id,
        workflowId: project.workflow_id
      }
    });
  }

  deleteWorkflow(): void {
    this.modal.confirm({
      nzTitle: 'Are you sure you want to delete this workflow?',
      nzContent: 'This action cannot be undone. All data associated with this workflow will be permanently deleted.',
      nzOkText: 'Yes, Delete',
      nzOkType: 'primary',
      nzOkDanger: true,
      nzOnOk: () => {
        this.workflowService.deleteWorkflow(this.workflowId).subscribe({
          next: () => {
            this.router.navigate(['/projects']);
          }
        });
      },
      nzCancelText: 'Cancel'
    });
  }

  onEditTitleClick(event: Event): void {
    event.stopPropagation();
    const modalRef = this.modal.create({
      nzTitle: 'Edit Project Title',
      nzContent: EditTitleModalComponent,
      nzOkText: 'Save',
      nzCancelText: 'Cancel',
      nzData: {
        initialTitle: this.titleSubject.value || ''
      },
      nzOnOk: (componentInstance) => {
        if (componentInstance.title && componentInstance.title.trim() && this.project) {
          const updatedProject = {
            ...this.project,
            title: componentInstance.title.trim()
          };
          this.projects.forEach(project => {
            if (project.id === this.project?.id) {
              project.title = updatedProject.title;
            }
          });
          localStorage.setItem('projects', JSON.stringify(this.projects));
          this.titleSubject.next(updatedProject.title);
          this.sidebarService.reloadProjects();
          return this.workflowService.updateProject(updatedProject).toPromise();
        }
        return Promise.resolve();
      }
    });
  }

  onTeamNameUpdated(event: {id: string, name: string}): void {
    if (this.projectTeams[event.id]) {
      const updatedTeam = {
        ...this.projectTeams[event.id],
        teamName: {
          value: event.name
        }
      };
      this.projectTeams[event.id] = updatedTeam;
      // Create a new object to trigger change detection
      this.projectTeams = { ...this.projectTeams };
      this.cdr.detectChanges();
    }
  }
}
