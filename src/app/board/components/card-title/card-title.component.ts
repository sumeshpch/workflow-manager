import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';

@Component({
    selector: 'app-card-title',
    templateUrl: './card-title.component.html',
    styleUrls: ['./card-title.component.scss'],
    standalone: false
})
export class CardTitleComponent implements OnInit, OnChanges {
  @Input() title: string = '';
  @Input() cardId: string = '';
  @Input() workflowId!: string;
  @Input() projectId!: string;
  @Output() onUpdateTitle = new EventEmitter();

  titleControl!: UntypedFormControl;

  constructor() {
    this.titleControl = new UntypedFormControl('');
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    const title = changes.title;
    if (title.currentValue !== title.previousValue) {
      this.titleControl.patchValue(this.title);
    }
  }

  onSubmit(): void {
    this.onUpdateTitle.emit({
      id: this.cardId,
      title: this.titleControl.value,
      workflowId: this.workflowId,
      projectId: this.projectId
    });
  }

  onCancel(): void {
    this.titleControl.patchValue(this.title);

    this.onUpdateTitle.emit({
      id: this.cardId,
      title: this.title,
      workflowId: this.workflowId,
      projectId: this.projectId
    });
  }

}
