import { Component, inject, Input, OnInit } from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';
import { filter, tap } from 'rxjs/operators';
import { takeUntilDestroyed } from '@app/shared/utils';

import { Card, Column, User, PartialCard } from '@app/core/interfaces';
import { select, Store } from '@ngrx/store';
import * as fromStore from '@app/core/store';
import { NzModalRef, NZ_MODAL_DATA } from 'ng-zorro-antd/modal';
import { Observable } from 'rxjs';

import { CardPriorities } from '@app/core/constants';

@Component({
  selector: 'app-card-edit',
  templateUrl: './card-edit.component.html',
  styleUrl: './card-edit.component.scss',
  standalone: false
})
export class CardEditComponent implements OnInit {
  readonly nzModalData = inject(NZ_MODAL_DATA);
  @Input() card!: Card;
  isNewCard = false;
  columns$!: Observable<Array<Column>>;
  users$!: Observable<Array<User>>;
  assignee$!: Observable<User | null | undefined>;

  CardPriorities = CardPriorities;
  
  titleControl: UntypedFormControl;
  assigneeControl: UntypedFormControl;
  columnControl: UntypedFormControl;
  priorityControl: UntypedFormControl;
  dueDateControl: UntypedFormControl;

  columns!: Array<Column>;
  users!: Array<User>;
  
  constructor(
    private store: Store<fromStore.AppState>,
    private modalRef: NzModalRef
  ) {
    this.titleControl = new UntypedFormControl(null, Validators.required);
    this.columnControl = new UntypedFormControl(null, Validators.required);
    this.assigneeControl = new UntypedFormControl(null, Validators.required);
    this.priorityControl = new UntypedFormControl(null, Validators.required);
    this.dueDateControl = new UntypedFormControl(null, Validators.required);
  }

  ngOnInit(): void {
    this.card = this.nzModalData.card;
    this.isNewCard = this.nzModalData.isNewCard || false;
    this.columns$ = this.store.pipe(select(fromStore.allColumns));
    this.users$ = this.store.pipe(select(fromStore.allUsers));

    this.subscribeEvents();
    // this.listenControls();
    console.log(this.card);
  }

  getColumnDropdownBackgroundColor(): string {
    const selectedColumn = this.columns?.find(c => c.id === this.columnControl.value);
    return selectedColumn?.bgButton || '#ccc';
  }

  getColumnDropdownColor(): string {
    const selectedColumn = this.columns?.find(c => c.id === this.columnControl.value);
    return selectedColumn?.color || '#000';
  }

  onUpdateCard(): void {
    if (this.isNewCard) {
      // Create new card
      const newCard: Card = {
        ...this.card,
        title: this.titleControl.value || '',
        columnId: this.columnControl.value,
        assigneeId: this.assigneeControl.value?.id || '',
        priority: this.priorityControl.value,
        dueDate: new Date(this.dueDateControl.value).toISOString().slice(0, 10),
        updatedAt: new Date().toISOString()
      };

      this.store.dispatch(fromStore.createCard({ card: newCard }));
      this.modalRef.close(newCard);
    } else {
      // Update existing card
      const partial: PartialCard = {
        id: this.card?.id || '',
        title: this.titleControl.value || '',
        columnId: this.columnControl.value,
        assigneeId: this.assigneeControl.value?.id || '',
        priority: this.priorityControl.value,
        dueDate: new Date(this.dueDateControl.value).toISOString().slice(0, 10),
        teamId: this.card?.teamId || '',
        projectId: this.card?.projectId || '',
        workflowId: this.card?.workflowId || '',
        type: this.card?.type
      };

      this.store.dispatch(fromStore.updateCard({ partial }));
      this.modalRef.close();
    }
  }

  onCancel(): void {
    this.modalRef.close();
  }

  private subscribeEvents(): void {
    this.titleControl.patchValue(this.card?.title, { emitEvent: false });

    this.columns$.pipe(
      filter(columns => !!columns),
      takeUntilDestroyed(this),
      tap(columns => (this.columns = columns))
    ).subscribe();

    this.users$.pipe(
      filter(users => !!users),
      takeUntilDestroyed(this),
      tap(users => (this.users = users))
    ).subscribe();
    
    this.columnControl.patchValue(this.card?.columnId, { emitEvent: false });
    this.priorityControl.patchValue(this.card?.priority, { emitEvent: false });
    this.dueDateControl.patchValue(new Date(this.card?.dueDate) || new Date(), { emitEvent: false });
    
    this.assignee$ = this.store.pipe(select(fromStore.selectUserById(this.card?.assigneeId)));
    this.assignee$.pipe(
      filter(assignee => !!assignee),
      takeUntilDestroyed(this),
      tap(assignee => (this.assigneeControl.patchValue(assignee, { emitEvent: false })))
    ).subscribe();
  }
}
