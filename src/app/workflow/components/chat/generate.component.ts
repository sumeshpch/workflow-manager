import { Component, OnInit, ChangeDetectorRef, AfterViewChecked, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { VertexService } from '@app/core/services/vertex.service';
import { WorkflowService } from '@app/core/services/workflow.service';
import { HttpErrorResponse } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { initializeApp } from "firebase/app";
import { initializeFirestore, CACHE_SIZE_UNLIMITED } from "firebase/firestore";
import { environment } from '@app/env';
import { Observable, of } from 'rxjs';
import { Router } from '@angular/router';
import { UserService } from '@app/core/services/user.service';

const app = initializeApp(environment.firebaseConfig);
const db = initializeFirestore(app, {
  cacheSizeBytes: CACHE_SIZE_UNLIMITED
});

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface Topic {
  id: string;
  title: string;
  description: string;
  prompt: string;
}

@Component({
  selector: 'app-generate',
  templateUrl: './generate.component.html',
  styleUrls: ['./generate.component.scss'],
  standalone: false
})
export class GenerateComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;
  chatForm: FormGroup;
  messages: Message[] = [];
  isLoading = false;
  errorMessage: string | null = null;
  selectedTopic: Topic | null = null;
  hasResponse = false;
  topicsLoaded = false;
  rateLimit = 100;

  topics: Observable<Topic[]> = of([]);

  constructor(
    private fb: FormBuilder,
    private vertexService: VertexService,
    private sanitizer: DomSanitizer,
    private cdr: ChangeDetectorRef,
    private workflowService: WorkflowService,
    private router: Router,
    private userService: UserService
  ) {
    this.chatForm = this.fb.group({
      message: ['', Validators.required]
    });
    this.topics = this.workflowService.getWorkflowTopics(db);
    this.topics.subscribe(topics => {
      this.topicsLoaded = true;
    });
    this.userService.getUserFromLocalStorage().then(user => {
      if (user?.id) {
        this.rateLimit = user.role === 'admin' ? 100 : this.rateLimit;
      }
    });
  }

  ngOnInit(): void {
    this.messages.push({
      role: 'assistant',
      content: 'Welcome! Please select a topic to get started.'
    });
  }

  ngAfterViewChecked(): void {
    this.cdr.detectChanges();
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
      }
    } catch (err) {
      console.error('Error scrolling to bottom:', err);
    }
  }

  private scrollToWorkflow(workflowId: string): void {
    const workflowElement = document.getElementById(workflowId);
    if (workflowElement) {
      workflowElement.scrollIntoView({ behavior: 'smooth' });
    }
  }

  onTopicSelect(topic: Topic): void {
    this.selectedTopic = topic;
    this.chatForm.get('message')?.setValue(topic.prompt);
    this.messages.push({
      role: 'assistant',
      content: `You've selected: ${topic.title}. Please describe your requirements in detail.`
    });
  }

  changeTopic(): void {
    this.selectedTopic = null;
    this.hasResponse = false;
    this.messages = [{
      role: 'assistant',
      content: 'Please select a new topic to get started.'
    }];
  }

  getStyledContent(content: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(content);
  }

  sendMessage(userMessage?: string): void {
    if ((this.chatForm.valid || userMessage) && !this.isLoading) {
      // Check rate limit
      const generatedMessageCount = parseInt(localStorage.getItem('generatedMessageCount') || '0');
      if (generatedMessageCount >= this.rateLimit) {
        this.messages.push({
          role: 'assistant',
          content: 'Rate limit exceeded. Please login to continue.'
        });
        return;
      }

      const message = userMessage || this.chatForm.get('message')?.value;
      this.messages.push({ role: 'user', content: message });
      
      // Increment message count
      localStorage.setItem('generatedMessageCount', (generatedMessageCount + 1).toString());

      this.chatForm.get('message')?.disable();
      this.isLoading = true;
      this.errorMessage = null;
      this.hasResponse = false;

      const retryRequest = (retryCount = 0) => {
        this.vertexService.generateWorkflow(message).subscribe({
          next: (response) => {
            try {
              if (response && response.workflowId && response.projectId) {
                // this.messages.push({ 
                //   role: 'assistant', 
                //   content: response.workflow
                // });
                this.hasResponse = true;
              } else {
                if (retryCount < 2) {
                  retryRequest(retryCount + 1);
                  return;
                }
                this.messages.push({ 
                  role: 'assistant', 
                  content: 'I apologize, but I could not generate a workflow at this time.'
                });
              }
            } catch (error) {
              if (retryCount < 2) {
                retryRequest(retryCount + 1);
                return;
              }
              this.messages.push({ 
                role: 'assistant', 
                content: 'I apologize, but I could not generate a workflow at this time.'
              });
            }
            this.isLoading = false;
            // this.chatForm.get('message')?.enable();
            // this.chatForm.reset();
            // this.cdr.detectChanges();
            // this.scrollToWorkflow(response.enquiry_id);
            this.router.navigate(['/projects/details']);
          },
          error: (error: HttpErrorResponse) => {
            if (retryCount < 2) {
              retryRequest(retryCount + 1);
              return;
            }
            if (error.status === 0) {
              this.errorMessage = 'Unable to connect to the server. Please check your internet connection and try again.';
            } else if (error.status === 404) {
              this.errorMessage = 'The requested service is not available. Please try again later.';
            } else {
              this.errorMessage = `An error occurred: ${error.message || 'Unknown error'}`;
            }

            this.messages.push({ 
              role: 'assistant', 
              content: this.errorMessage
            });
            this.isLoading = false;
            this.chatForm.get('message')?.enable();
            this.chatForm.reset();
            this.cdr.detectChanges();
            this.scrollToBottom();
          }
        });
      };

      retryRequest();
    }
  }

  regenerateWorkflow(): void {
    if (this.messages.length >= 2) {
      const userMessage = this.messages[this.messages.length - 2].content;
      this.sendMessage(userMessage);
    }
  }

  saveWorkflow(): void {
    this.userService.getUserFromLocalStorage().then(user => {
      if (user?.id) {
        const workflow = localStorage.getItem('generatedWorkflow');
        if (workflow) {
          const workflowData = JSON.parse(workflow);
          this.workflowService.createProject(workflowData.project, workflowData.teams, workflowData.steps).subscribe({
            next: (response) => {
              this.router.navigate(['/projects']);
            }
          });
        }
      } else {
        localStorage.setItem('saveWorkflow', 'true');
        this.router.navigate(['/authentication/login']);
      }
    });
  }

  trackByFn(index: number, item: Message): number {
    return index;
  }
} 