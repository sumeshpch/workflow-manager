import { Component, OnInit } from '@angular/core';
import { NzModalRef } from 'ng-zorro-antd/modal';
import { FormsModule } from '@angular/forms';
import { NzInputModule } from 'ng-zorro-antd/input';

@Component({
  selector: 'app-edit-title-modal',
  template: `
    <div class="edit-title-container">
      <input nz-input [(ngModel)]="title" placeholder="Enter project title" />
    </div>
  `,
  styles: [`
    .edit-title-container {
      padding: 16px;
      
      input {
        width: 100%;
        padding: 8px 12px;
        border: 1px solid #d9d9d9;
        border-radius: 4px;
        font-size: 14px;
        transition: all 0.3s;

        &:hover {
          border-color: #40a9ff;
        }

        &:focus {
          border-color: #40a9ff;
          box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
          outline: none;
        }
      }
    }
  `],
  standalone: true,
  imports: [FormsModule, NzInputModule]
})
export class EditTitleModalComponent implements OnInit {
  title: string = '';

  constructor(private modalRef: NzModalRef) {}

  ngOnInit() {
    const data = this.modalRef.getConfig().nzData;
    this.title = data?.initialTitle || '';
  }
} 