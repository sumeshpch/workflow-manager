import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';

import { filter, tap } from 'rxjs/operators';

import { User } from '@app/core/interfaces';
import { Destroyable, takeUntilDestroyed } from '@app/shared/utils';

@Destroyable()
@Component({
    selector: 'app-card-reporter',
    templateUrl: './card-reporter.component.html',
    styleUrls: ['./card-reporter.component.scss'],
    standalone: false
})
export class CardReporterComponent implements OnInit, OnChanges {
  @Input() users: Array<User> | null = [];
  @Input() reporter!: User | null | undefined;
  @Input() cardId!: string;
  @Input() workflowId!: string;
  @Input() projectId!: string;
  @Output() updateReporter = new EventEmitter();

  reporterControl: UntypedFormControl;

  constructor() {
    this.reporterControl = new UntypedFormControl(null);
  }

  ngOnInit(): void {
    this.reporterControl.valueChanges.pipe(
      filter(value => !!value),
      takeUntilDestroyed(this),
      tap(reporter => {
        this.updateReporter.emit({
          id: this.cardId,
          reporterId: reporter.id,
          workflowId: this.workflowId,
          projectId: this.projectId
        });
      })
    ).subscribe();
  }

  ngOnChanges(changes: SimpleChanges): void {
    const reporter = changes.reporter;

    if (reporter && reporter.previousValue !== reporter.currentValue && this.reporter) {
      this.reporterControl.patchValue(this.reporter, { emitEvent: false });
    }
  }

}
