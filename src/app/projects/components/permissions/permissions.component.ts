import { Component, Input, OnInit } from '@angular/core';
import { Card, User } from '@app/core/interfaces';
import { Observable, BehaviorSubject } from 'rxjs';
import { Store, select } from '@ngrx/store';
import * as fromStore from '@app/core/store';
import { WorkflowService } from '@app/core/services/workflow.service';

interface UserWithPermissions extends User {
  permissions: {
    id: string;
    add: boolean;
    assign: boolean;
    edit: boolean;
    remove: boolean;
    isAdmin: boolean;
  };
}

@Component({
  selector: 'app-permissions',
  templateUrl: './permissions.component.html',
  styleUrl: './permissions.component.scss',
  standalone: false
})
export class PermissionsComponent implements OnInit {
  @Input() projectId!: string;
  @Input() workflowId!: string;
  cards$!: Observable<Array<Card>>;
  avatars$ = new BehaviorSubject<UserWithPermissions[]>([]);
  userPrivileges$!: Observable<any>;
  
  constructor(
    private store: Store<fromStore.AppState>,
    private workflowService: WorkflowService
  ) { }

  ngOnInit(): void {
    this.cards$ = this.store.pipe(select(fromStore.allCards));
    this.userPrivileges$ = this.workflowService.getFirebaseWorkflowAllUserPrivilege(this.workflowId);
    this.userPrivileges$.subscribe(userPrivileges => {
      const avatars: UserWithPermissions[] = [];
      userPrivileges.forEach((userPrivilege: any) => {
        if (!userPrivilege.isSuperAdmin) {
          this.store.pipe(select(fromStore.selectUserById(userPrivilege.userId))).subscribe(user => {
            if (user) {
              const userWithPermissions: UserWithPermissions = {
                ...user,
                permissions: {
                  id: userPrivilege.id,
                  add: userPrivilege.isAdmin ? true : userPrivilege.taskPrivileges.add,
                  assign: userPrivilege.isAdmin ? true : userPrivilege.taskPrivileges.assign,
                  edit: userPrivilege.isAdmin ? true : userPrivilege.taskPrivileges.edit,
                  remove: userPrivilege.isAdmin ? true : userPrivilege.taskPrivileges.remove,
                  isAdmin: userPrivilege.isAdmin
                }
              };
              avatars.push(userWithPermissions);
              this.avatars$.next(avatars);
            } else {
              const userWithPermissions: UserWithPermissions = {
                id: userPrivilege.userId,
                name: userPrivilege.userName || userPrivilege.email,
                email: userPrivilege.email,
                avatar: '/assets/avatars/no-avatar.png',
                permissions: {
                  id: userPrivilege.id,
                  add: userPrivilege.isAdmin ? true : userPrivilege.taskPrivileges.add,
                  assign: userPrivilege.isAdmin ? true : userPrivilege.taskPrivileges.assign,
                  edit: userPrivilege.isAdmin ? true : userPrivilege.taskPrivileges.edit,
                  remove: userPrivilege.isAdmin ? true : userPrivilege.taskPrivileges.remove,
                  isAdmin: userPrivilege.isAdmin
                }
              };
              avatars.push(userWithPermissions);
              this.avatars$.next(avatars);
            }
          });
        }
      });
    });
  }

  applyPermission(permission: string, userPrivilegeId: string, status: boolean) {
    this.workflowService.updateFirebaseWorkflowUserPrivilege(
      this.workflowId,
      userPrivilegeId,
      permission,
      status
    ).then(() => {
      // TODO: Refresh the user privileges
    });
  }

  applyAdminPermission(userPrivilegeId: string, status: boolean) {
    this.workflowService.updateFirebaseWorkflowUserAdminPrivilege(
      this.workflowId,
      userPrivilegeId,
      status
    ).then(() => {
      // TODO: Refresh the user privileges
    });
  }
}
