import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';

import { filter, tap } from 'rxjs/operators';

import { CardPriorities } from '@app/core/constants';
import { Destroyable, takeUntilDestroyed } from '@app/shared/utils';

@Destroyable()
@Component({
    selector: 'app-card-priority',
    templateUrl: './card-priority.component.html',
    styleUrls: ['./card-priority.component.scss'],
    standalone: false
})
export class CardPriorityComponent implements OnInit, OnChanges {
  @Input() cardId: string = '';
  @Input() priority: string = '';
  @Input() workflowId!: string;
  @Input() projectId!: string;
  @Output() updatePriority = new EventEmitter();

  editMode = false;

  CardPriorities = CardPriorities;
  priorityControl: UntypedFormControl;

  constructor() {
    this.priorityControl = new UntypedFormControl(null);
  }

  ngOnInit(): void {
    this.priorityControl.valueChanges.pipe(
      filter(value => !!value),
      takeUntilDestroyed(this),
      tap(value => {
        this.updatePriority.emit({
          id: this.cardId,
          priority: value,
          workflowId: this.workflowId,
          projectId: this.projectId
        });
      })
    ).subscribe();
  }

  ngOnChanges(changes: SimpleChanges): void {
    const priority = changes.priority;

    if (priority && priority.previousValue !== priority.currentValue && this.priority) {
      this.priorityControl.patchValue(this.priority, { emitEvent: false });
    }
  }

  onEnableEditMode(): void {
    this.editMode = true;
  }

}
