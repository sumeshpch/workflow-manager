import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';

import { PartialCard } from '@app/core/interfaces';

@Component({
    selector: 'app-card-environment',
    templateUrl: './card-environment.component.html',
    styleUrls: ['./card-environment.component.scss'],
    standalone: false
})
export class CardEnvironmentComponent implements OnInit {
  @Input() environment: string = '';
  @Input() cardId!: string;
  @Input() workflowId!: string;
  @Input() projectId!: string;

  @Output() updateCardEnvironment = new EventEmitter();

  editMode = false;

  envForm: UntypedFormGroup;

  constructor() {
    this.envForm = new UntypedFormGroup({
      environment: new UntypedFormControl(''),
    });
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    const environment = changes.environment;
    if (environment && environment.currentValue !== environment.previousValue) {
      this.envForm.patchValue({
        environment: this.environment,
      });
    }
  }

  onUpdateEnvironment(): void {
    this.editMode = false;
    const partial: PartialCard = {
      id: this.cardId,
      environment: this.envForm.value.environment,
      workflowId: this.workflowId,
      projectId: this.projectId
    };

    this.updateCardEnvironment.emit(partial);
  }

}
