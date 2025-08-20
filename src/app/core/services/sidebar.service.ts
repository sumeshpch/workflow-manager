import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SidebarService {
  private reloadProjectsSubject = new Subject<void>();
  reloadProjects$ = this.reloadProjectsSubject.asObservable();

  reloadProjects() {
    this.reloadProjectsSubject.next();
  }
} 