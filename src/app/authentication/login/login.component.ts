import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { UserService } from '@app/core/services/user.service';
import { WorkflowService } from '@app/core/services/workflow.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { User } from '@app/core/interfaces';
import { avatars } from '@app/core/services/user.service';

const materialModules = [
  RouterOutlet,
  FormsModule,
  CommonModule
  ];
  
  @Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrl: './login.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
  })
  
  export class LoginComponent {
    uid: string = '';
    password: string = '';
    regPassword: string = '';
    name: string = '';
    email: string = '';
    loginValid: boolean = true;
    registerValid: boolean = true;
    errorMessage: string = '';
    
    constructor(
      private userService: UserService,
      private router: Router,
      private cdr: ChangeDetectorRef,
      private workflowService: WorkflowService
    ) {
    }
    
    login(): void {
      this.userService.login(this.uid, this.password).then((credential) => {
        this.loginValid = true;
        this.saveUser(credential);
        this.router.navigate(['/projects']);
      }).catch((err: any) => {
        this.loginValid = false;
        this.cdr.detectChanges();
      });
    }

    register(): void {
      this.userService.register(this.name, this.email, this.regPassword).then((credential) => {
        this.registerValid = true;
        this.saveUser(credential);
        this.router.navigate(['/projects']);
      }).catch((err: any) => {
        console.log(err.message);
        this.errorMessage = err.message.includes('email-already-in-use')
        ? 'Email already in use! Please try with a different email'
        : 'Some error occured. Please try later!';
        this.registerValid = false;
        this.cdr.detectChanges();
      });
    }

    toggleForm(): void {
      const container = document.querySelector('.cont');
      if (container) {
        container.classList.toggle('s--signup');
      }
    }

    saveUser(credential: any): void {
      const user: User = {
        id: credential.user.uid,
        name: credential.user.displayName || credential.user.email || 'no-name',
        avatar: avatars[0],
        email: credential.user.email,
        token: credential.user.getIdToken(),
        role: 'user'
      };
      localStorage.setItem('currentUser', JSON.stringify(user));
      const saveWorkflow = localStorage.getItem('saveWorkflow');
      if (saveWorkflow === 'true') {
        localStorage.removeItem('saveWorkflow');
        this.saveWorkflow();
      }
    }

    saveWorkflow(): void {
      const workflow = localStorage.getItem('generatedWorkflow');
      if (workflow) {
        const workflowData = JSON.parse(workflow);
        this.workflowService.createProject(workflowData.project, workflowData.teams, workflowData.steps).subscribe({
          next: (response) => {
            localStorage.removeItem('generatedWorkflow');
          }
        });
      }
    }
  }
