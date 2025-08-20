import { Component, Input } from '@angular/core';
import { Column } from '@app/core/interfaces';

@Component({
  selector: 'app-card-status',
  templateUrl: './card-status.component.html',
  styleUrl: './card-status.component.scss',
  standalone: false
})
export class CardStatusComponent {
  @Input() status!: Column | null | undefined;
}
