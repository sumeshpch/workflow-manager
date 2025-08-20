import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { PartialCard } from '@app/core/interfaces';

@Component({
    selector: 'app-card-description',
    templateUrl: './card-description.component.html',
    styleUrls: ['./card-description.component.scss'],
    standalone: false
})
export class CardDescriptionComponent implements OnInit, OnChanges {
  @Input() description: string = '';
  @Input() cardId!: string;
  @Input() workflowId!: string;
  @Input() projectId!: string;
  @Output() updateDescription = new EventEmitter();

  editMode = false;

  descriptionForm: UntypedFormGroup;

  constructor() {
    this.descriptionForm = new UntypedFormGroup({
      description: new UntypedFormControl(''),
    });
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    const description = changes.description;
    if (description && description.currentValue !== description.previousValue) {
      this.descriptionForm.patchValue({
        description: this.description,
      });
    }
  }

  onUpdateDescription(): void {
    this.editMode = false;
    const partial: PartialCard = {
      id: this.cardId,
      description: this.descriptionForm.value.description,
      workflowId: this.workflowId,
      projectId: this.projectId
    };

    this.updateDescription.emit(partial);
  }

}
