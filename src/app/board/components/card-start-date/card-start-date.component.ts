import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';

import { NzDatePickerComponent } from 'ng-zorro-antd/date-picker';
import { filter, tap } from 'rxjs/operators';

import { Destroyable, takeUntilDestroyed } from '@app/shared/utils';

@Destroyable()
@Component({
    selector: 'app-card-start-date',
    templateUrl: './card-start-date.component.html',
    styleUrls: ['./card-start-date.component.scss'],
    standalone: false
})
export class CardStartDateComponent implements OnInit, OnChanges {
  @ViewChild('picker', { static: false }) datePicker!: NzDatePickerComponent;
  @Input() startDate!: string;
  @Input() cardId!: string;
  @Input() workflowId!: string;
  @Input() projectId!: string;
  @Output() updateStartDate = new EventEmitter();

  editMode = false;

  startDateControl: UntypedFormControl;

  constructor() {
    this.startDateControl = new UntypedFormControl(new Date());
  }

  ngOnInit(): void {
    this.startDateControl.valueChanges.pipe(
      filter(value => !!value),
      takeUntilDestroyed(this),
      tap((startDate: Date) => {
          this.updateStartDate.emit({
            id: this.cardId,
            startDate: startDate.toISOString(),
            workflowId: this.workflowId,
            projectId: this.projectId
          });
        }
      )
    ).subscribe();
  }

  ngOnChanges(changes: SimpleChanges): void {
    const startDate = changes.startDate;
    if (startDate && startDate.currentValue !== startDate.previousValue && this.startDate) {
      this.startDateControl.patchValue(new Date(this.startDate), { emitEvent: false });
    }
  }

  onEnableEditMode(): void {
    this.editMode = true;
    setTimeout(() => {
      this.datePicker.open();
    });
  }

}
