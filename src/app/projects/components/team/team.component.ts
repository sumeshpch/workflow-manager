import { Component, OnInit, Input, Output, EventEmitter, ViewContainerRef } from '@angular/core';
import { Card, User, Column } from '@app/core/interfaces';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { Store, select } from '@ngrx/store';
import * as fromStore from '@app/core/store';
import { CardDoneStatus } from '@app/core/constants/card-done-status';
import { NzModalService } from 'ng-zorro-antd/modal';
import { EditTitleModalComponent } from '../edit-title-modal/edit-title-modal.component';
import { CardEditComponent } from '../card-edit/card-edit.component';
import { WorkflowService } from '@app/core/services/workflow.service';
import { BoardService } from '@app/core/services/board.service';
import { nanoid } from 'nanoid';
import { CardTypesEnum } from '@app/core/enums';

@Component({
  selector: 'app-team',
  templateUrl: './team.component.html',
  styleUrl: './team.component.scss',
  standalone: false
})
export class TeamComponent implements OnInit {
  @Input() teamId!: any;
  @Input() teamView!: string;
  @Input() teamName!: string;
  @Input() workflowId!: string;
  @Input() projectId!: string;
  @Input() workflowFromLocalStorage!: boolean;
  @Input() privilege!: boolean;
  @Output() teamNameUpdated = new EventEmitter<{id: string, name: string}>();
  cards$!: Observable<Array<Card>>;
  completedCards = 0;
  totalCards = 0;
  progress = 0;
  avatars: Array<User> = [];
  
  constructor(
    private store: Store<fromStore.AppState>,
    private modal: NzModalService,
    private workflowService: WorkflowService,
    private boardService: BoardService,
    private viewContainerRef: ViewContainerRef
  ) { }

  ngOnInit(): void {
    if (this.teamId !== 1000) {
      this.cards$ = this.store.pipe(
        select(fromStore.selectCardsByTeamId(this.teamId)),
        map(cards => cards.sort((a, b) => a.stepNumber - b.stepNumber))
      );
    } else {
      this.cards$ = this.store.pipe(
        select(fromStore.selectCardsByTeamId('0')),
        map(cards => cards.sort((a, b) => a.stepNumber - b.stepNumber))
      );
    }

    this.cards$.subscribe(cards => {
      
      this.totalCards = cards.length;
      this.completedCards = cards.filter(card => card.columnId === CardDoneStatus).length;
      cards.forEach(card => {
        this.store.pipe(select(fromStore.selectUserById(card.assigneeId))).subscribe(user => {
          if (user && !this.avatars.some(avatar => avatar.id === user.id)) this.avatars.push(user);
        });
      });
      this.progress = this.totalCards > 0 ? Math.round((this.completedCards / this.totalCards) * 100) : 0;
    });
  }

  onEditTeamNameClick(event: Event): void {
    event.stopPropagation();
    const modalRef = this.modal.create({
      nzTitle: 'Edit Team Name',
      nzContent: EditTitleModalComponent,
      nzOkText: 'Save',
      nzCancelText: 'Cancel',
      nzData: {
        initialTitle: this.teamName
      },
      nzOnOk: (componentInstance) => {
        if (componentInstance.title && componentInstance.title.trim()) {
          const team = {
            id: this.teamId,
            workflow_id: this.workflowId,
            teamName: {
              value: componentInstance.title.trim()
            }
          };
          this.teamName = componentInstance.title.trim();
          this.teamNameUpdated.emit({ id: this.teamId, name: componentInstance.title.trim() });
          return this.workflowService.updateTeam(team).toPromise();
        }
        return Promise.resolve();
      }
    });
  }

  onAddNewCard(stepNumber: number): void {
    // First, get current team cards and update stepNumbers of subsequent cards
    this.cards$.pipe(take(1)).subscribe(async (cards) => {
      // Find cards with stepNumber >= new stepNumber (already filtered by team)
      const cardsToUpdate = cards.filter(card => card.stepNumber > stepNumber);

      // Create a new card template with required properties
      const newCard: Card = {
        id: nanoid(),
        ordinalId: 0,
        stepNumber: ++stepNumber,
        title: '',
        type: this.teamView === 'essential-requirements' ? CardTypesEnum.STORY : CardTypesEnum.TASK,
        teamId: this.teamView === 'essential-requirements' ? '0' : this.teamId?.toString() || '',
        projectId: this.projectId || '',
        workflowId: this.workflowId || '',
        columnId: '', // Will be selected in modal
        priority: 'medium',
        assigneeId: '',
        reporterId: '',
        labels: [],
        description: '',
        environment: '',
        startDate: new Date().toISOString().slice(0, 10),
        dueDate: new Date().toISOString().slice(0, 10),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Open the card edit modal for creating a new card
      const modalRef = this.modal.create({
        nzContent: CardEditComponent,
        nzClosable: false,
        nzAutofocus: null,
        nzViewContainerRef: this.viewContainerRef,
        nzWidth: '40%',
        nzFooter: null,
        nzStyle: { top: '5%' },
        nzData: {
          card: newCard,
          isNewCard: true
        }
      });

      // Handle modal close if needed
      modalRef.afterClose.subscribe(async (result) => {
        if (result) {
          console.log('New card created:', result);
          // Update stepNumbers of subsequent cards
          for (const cardToUpdate of cardsToUpdate) {
            const updatedCard = { 
              ...cardToUpdate, 
              stepNumber: Number(cardToUpdate.stepNumber) + 1
            };
            await this.boardService.updateCard({
              id: updatedCard.id,
              stepNumber: updatedCard.stepNumber,
              teamId: updatedCard.teamId,
              workflowId: updatedCard.workflowId,
              projectId: updatedCard.projectId,
              type: updatedCard.type
            });
          }
        }
      });
    });
  }

  onDeleteCard(cardToDelete: Card): void {
    // First, get current team cards and update stepNumbers of subsequent cards
    this.cards$.pipe(take(1)).subscribe(async (cards) => {
      // Find cards with stepNumber >= new stepNumber (already filtered by team)
      const cardsToUpdate = cards.filter(card => card.stepNumber > cardToDelete.stepNumber);

      this.modal.confirm({
        nzTitle: 'Delete Card',
        nzContent: `Are you sure you want to delete "${cardToDelete.title}"?`,
        nzOkText: 'Delete',
        nzOkType: 'primary',
        nzOkDanger: true,
        nzCancelText: 'Cancel',
        nzOnOk: async () => {
            const result = await this.boardService.deleteCard(cardToDelete);
            result.subscribe(async () => {
             console.log('Card deleted successfully');
             // Update stepNumbers of subsequent cards
             for (const cardToUpdate of cardsToUpdate) {
               const updatedCard = { 
                 ...cardToUpdate, 
                 stepNumber: Number(cardToUpdate.stepNumber) - 1
               };
               await this.boardService.updateCard({
                 id: updatedCard.id,
                 stepNumber: updatedCard.stepNumber,
                 teamId: updatedCard.teamId,
                 workflowId: updatedCard.workflowId,
                 projectId: updatedCard.projectId,
                 type: updatedCard.type
               });
             }
           });
        }
      });
    });
  }
}
