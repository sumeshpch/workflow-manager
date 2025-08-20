import { Component, OnInit, ViewContainerRef } from '@angular/core';
import { WorkflowService } from '@app/core/services/workflow.service';
import { BoardService } from '@app/core/services/board.service';
import { mergeMap, Observable, of, combineLatest, map, startWith, filter } from 'rxjs';
import { UserService } from '@app/core/services/user.service';
import { CardEditComponent } from '@app/projects/components/card-edit/card-edit.component';
import { Card, User } from '@app/core/interfaces';
import { Store, select } from '@ngrx/store';
import * as fromStore from '@app/core/store';
import { NzModalService } from 'ng-zorro-antd/modal';
import { Router } from '@angular/router';

@Component({
  selector: 'app-todays-task',
  templateUrl: './todays-task.component.html',
  styleUrls: ['./todays-task.component.scss'],
  standalone: false
})
export class TodaysTaskComponent implements OnInit {
  modalRef: any;
  cards: Observable<Card[]> = of([]);
  filteredCards$: Observable<Card[]> = of([]);
  loading = false;
  selectedPriority: string = '';
  showUnassignedOnly = false;

  constructor(
    private workflowService: WorkflowService,
    private boardService: BoardService,
    private userService: UserService,
    private store: Store<fromStore.AppState>,
    private modal: NzModalService,
    private viewContainerRef: ViewContainerRef,
    private router: Router
  ) {
    this.store.dispatch(fromStore.getUsers());
    this.store.dispatch(fromStore.getColumns());
    this.store.pipe(select(fromStore.allUsers));
    this.store.pipe(select(fromStore.allColumns));
    this.userService.getUserFromLocalStorage().then(user => {
      if (user?.id) {
        this.loading = true;
        this.cards = this.workflowService.getBoardProjects().pipe(
          mergeMap(projects => {
            if (projects.length > 0) {
              const cardObservables = projects.map(project => 
                this.boardService.getTodayCards(project.workflow_id, project.id)
              );
              return combineLatest(cardObservables).pipe(
                map(cardArrays => {
                  this.loading = false;
                  return cardArrays.reduce((acc, cards) => acc.concat(cards), []);
                })
              );
            }
            this.loading = false;
            return of([]);
          })
        );
        
        // Setup filtered cards observable
        this.setupFilters();
      }
    });
  }

  ngOnInit(): void {
    // Initialize component
  }

  private setupFilters(): void {
    this.filteredCards$ = this.cards.pipe(
      map(cards => this.applyFilters(cards)),
      startWith([])
    );
  }

  private applyFilters(cards: Card[]): Card[] {
    let filtered = [...cards];

    // Filter by priority
    if (this.selectedPriority) {
      filtered = filtered.filter(card => card.priority === this.selectedPriority);
    }

    // Filter unassigned only
    if (this.showUnassignedOnly) {
      filtered = filtered.filter(card => card.assigneeId === '0');
    }

    return filtered;
  }

  // Trigger filter update when filter values change
  onFilterChange(): void {
    this.setupFilters();
  }

  onUnassignedChange(event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    this.showUnassignedOnly = checkbox.checked;
    this.onFilterChange();
  }

  getPriorityColor(priority: string): string {
    switch (priority?.toLowerCase()) {
      case 'high': return 'red';
      case 'medium': return 'orange';
      case 'low': return 'green';
      default: return 'default';
    }
  }

  getPriorityIcon(priority: string): string {
    switch (priority?.toLowerCase()) {
      case 'high': return 'exclamation-circle';
      case 'medium': return 'warning';
      case 'low': return 'info-circle';
      default: return 'minus-circle';
    }
  }

  getTeamColor(teamName: string): string {
    const colors = ['blue', 'green', 'orange', 'red', 'purple', 'cyan'];
    const hash = teamName.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    return colors[Math.abs(hash) % colors.length];
  }

  getStatusColor(columnId: string): string {
    // Map column IDs to status colors
    const statusMap: { [key: string]: string } = {
      'f35ae884-5f3d-11ec-bf63-0242ac130002': 'default', // To Do
      '00a34018-5f3e-11ec-bf63-0242ac130002': 'processing', // In Progress
      '0947554c-5f3e-11ec-bf63-0242ac130002': 'warning', // In Review
      '048d7072-5f3e-11ec-bf63-0242ac130002': 'success' // Done
    };
    return statusMap[columnId] || 'default';
  }

  getStatusName(columnId: string): string {
    const statusMap: { [key: string]: string } = {
      'f35ae884-5f3d-11ec-bf63-0242ac130002': 'To Do',
      '00a34018-5f3e-11ec-bf63-0242ac130002': 'In Progress',
      '0947554c-5f3e-11ec-bf63-0242ac130002': 'In Review',
      '048d7072-5f3e-11ec-bf63-0242ac130002': 'Done'
    };
    return statusMap[columnId] || 'Unknown';
  }

  getAvatarUrl(userId: string): string {
    // Generate a simple avatar URL based on user ID
    return `https://ui-avatars.com/api/?name=${userId}&size=32&background=random`;
  }

  getAssigneeName(userId: string): string {
    // You might want to fetch actual user names from a service
    return `User ${userId}`;
  }

  getUserById(userId: string): Observable<User> {
    return this.store.pipe(
      select(fromStore.selectUserById(userId)),
      filter((user): user is User => user !== null && user !== undefined)
    );
  }

  isOverdue(dueDate: string): boolean {
    return new Date(dueDate) < new Date();
  }

  viewTask(card: Card): void {
    this.router.navigate(['/projects/details'], {queryParams: {projectId: card.projectId, workflowId: card.workflowId}});
  }

  openEditTaskModal(card: Card): void {
    this.modalRef = this.modal.create({
      nzContent: CardEditComponent,
      nzClosable: false,
      nzAutofocus: null,
      nzViewContainerRef: this.viewContainerRef,
      nzWidth: '40%',
      nzFooter: null,
      nzStyle: { top: '5%' },
      nzData: {
        card: card
      }
    });
  }
} 