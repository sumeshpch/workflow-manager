import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';

import { tap } from 'rxjs/operators';

import { Destroyable, takeUntilDestroyed } from '@app/shared/utils';
import { CardFilter } from '@app/core/interfaces';

@Destroyable()
@Component({
    selector: 'app-board-action',
    templateUrl: './board-action.component.html',
    styleUrls: ['./board-action.component.scss'],
    standalone: false
})
export class BoardActionComponent implements OnInit {
  @Input() clearFiltersVisible!: boolean | null;
  @Output() updateCardFilters = new EventEmitter();

  filterFormGroup: UntypedFormGroup;
  groupByControl: UntypedFormControl;

  contextMenuVisible = false;

  constructor() {
    this.groupByControl = new UntypedFormControl('None');

    this.filterFormGroup = new UntypedFormGroup({
      assignees: new UntypedFormControl([]),
      labels: new UntypedFormControl([]),
      types: new UntypedFormControl([]),
    });
  }

  ngOnInit(): void {
    this.filterFormGroup.valueChanges.pipe(
      takeUntilDestroyed(this),
      tap(filters => this.updateFilters(filters))
    ).subscribe();
  }

  updateFilters(filters: CardFilter): void {
    this.updateCardFilters.emit(filters);
  }

  clearFilters(): void {
    this.filterFormGroup.reset({ assignees: [], labels: [], types: [] });
  }

}
