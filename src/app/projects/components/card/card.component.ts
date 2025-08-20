import { Component, Input, OnInit, ViewContainerRef } from '@angular/core';
import { Card, PartialCard } from '../../../core/interfaces/card.interface';
import { Store, select } from '@ngrx/store';
import * as fromStore from '@app/core/store';
import { Observable, of } from 'rxjs';
import { Column, User } from '@app/core/interfaces';
import { map } from 'rxjs/operators';
import { CardEditComponent } from '../card-edit/card-edit.component';
import { NzModalService } from 'ng-zorro-antd/modal';
import { Router } from '@angular/router';

import { CardPriorities } from '@app/core/constants';

@Component({
  selector: 'app-card',
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss',
  standalone: false
})
export class CardComponent implements OnInit {
  @Input() card!: Card;
  modalRef: any;

  assignee$!: Observable<User | null | undefined>;
  status$!: Observable<Column | null | undefined>;
  priority!: string;
  // doneColumnId = '048d7072-5f3e-11ec-bf63-0242ac130002';

  constructor(
    private store: Store<fromStore.AppState>,
    private modal: NzModalService,
    private viewContainerRef: ViewContainerRef,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.assignee$ = this.store.pipe(select(fromStore.selectUserById(this.card.assigneeId)));
    this.status$ = this.store.pipe(select(fromStore.allColumns)).pipe(
      map(columns => columns.find(column => column.id === this.card.columnId))
    );
    this.priority = CardPriorities.find(priority => priority.name === this.card.priority)?.icon || 'priorityLowest';
  }

  updateCard() {
    const loggedUser = localStorage.getItem('currentUser');
    if (loggedUser) {
      const user = JSON.parse(loggedUser);
      if (user?.id) {
        this.openCreateProjectModal();
      }
    }
    // const updateCard: PartialCard = {
    //   id: this.card.id,
    //   columnId: this.doneColumnId,
    //   assigneeId: this.card.assigneeId,
    //   priority: this.card.priority,
    //   dueDate: this.card.dueDate,
    //   projectId: this.card.projectId,
    //   workflowId: this.card.workflowId,
    //   teamId: this.card.teamId,
    //   type: this.card.type
    // };
    // this.store.dispatch(fromStore.updateCard({partial: updateCard}));
  }

  openCreateProjectModal(): void {
    this.modalRef = this.modal.create({
      nzContent: CardEditComponent,
      nzClosable: false,
      nzAutofocus: null,
      nzViewContainerRef: this.viewContainerRef,
      nzWidth: '40%',
      nzFooter: null,
      nzStyle: { top: '5%' },
      nzData: {
        card: this.card
      }
    });

    // this.modalRef.afterClose.subscribe(_ => {
    //   this.router.navigate(['/projects']);
    // });
  }
}
