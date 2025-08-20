import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@app/shared/utils';

import { delay, map, switchMap } from 'rxjs/operators';
import { Observable, of, from, combineLatest, firstValueFrom } from 'rxjs';
import { Store, select } from '@ngrx/store';

import { Card, Column, Comment, PartialCard, User, Project, PartialProject } from '@app/core/interfaces';
import { CardTypesEnum } from '@app/core/enums';
import * as fromStore from '@app/core/store';

import { initializeApp } from "firebase/app";
import { collection, getDocs, Firestore, query, where, updateDoc, orderBy, onSnapshot, QuerySnapshot, DocumentData, initializeFirestore, CACHE_SIZE_UNLIMITED, doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';

const app = initializeApp(environment.firebaseConfig);
const db = initializeFirestore(app, {
  cacheSizeBytes: CACHE_SIZE_UNLIMITED
});

const avatars = [
  './assets/avatars/bitcoin.png',
  './assets/avatars/dogecoin.png',
  './assets/avatars/near.png',
  './assets/avatars/shiba.png',
  './assets/avatars/usdt.png',
  './assets/avatars/solana.png',
  './assets/avatars/tron.png',
  './assets/avatars/cake.png',
];
const columns = [
  'f35ae884-5f3d-11ec-bf63-0242ac130002',
  '00a34018-5f3e-11ec-bf63-0242ac130002',
  '0947554c-5f3e-11ec-bf63-0242ac130002',
  '048d7072-5f3e-11ec-bf63-0242ac130002'
];

@Injectable({ providedIn: 'root' })
export class BoardService {
  constructor(
    private httpClient: HttpClient, 
    private activatedRoute: ActivatedRoute,
    private store: Store<fromStore.AppState>
  ) {}

  getFirebaseUsers(db: Firestore): Observable<User[]> {
    return new Observable(subscriber => {
      const usersCol = collection(db, 'Users');
      const unsubscribe = onSnapshot(usersCol, (snapshot: QuerySnapshot<DocumentData>) => {
        const userList = snapshot.docs.map(doc => doc.data() as User);
        subscriber.next(userList);
      }, (error: Error) => {
        subscriber.error(error);
      });

      return () => unsubscribe();
    });
  }

  getFirebaseTeamIDs(db: Firestore, workflowId: string): Observable<string[]> {
    return new Observable(subscriber => {
      // Validate workflowId to prevent Firebase collection reference errors
      if (!workflowId || workflowId.trim() === '') {
        subscriber.next([]);
        subscriber.complete();
        return () => {};
      }

      const teamsCol = collection(db, 'workflow', workflowId, 'teamOrderedItems');
      const unsubscribe = onSnapshot(teamsCol, (snapshot: QuerySnapshot<DocumentData>) => {
        const teamsList = snapshot.docs.map(doc => doc.id);
        subscriber.next(teamsList);
      }, (error: Error) => {
        subscriber.error(error);
      });

      return () => unsubscribe();
    });
  }

  getFirebaseWorkflowSteps(db: Firestore, workflowId: string, basicRequirementId: string, today: boolean = false): Observable<Card[]> {
    return new Observable(subscriber => {
      // Validate parameters to prevent Firebase collection reference errors
      if (!workflowId || workflowId.trim() === '' || !basicRequirementId || basicRequirementId.trim() === '') {
        subscriber.next([]);
        subscriber.complete();
        return () => {};
      }

      const unsubscribes: (() => void)[] = [];
      let allSteps: Card[] = [];

      this.getFirebaseTeamIDs(db, workflowId).subscribe(teamIDs => {
        teamIDs.forEach(teamId => {
          const teamRolesCol = collection(db, 'workflow', workflowId, 'teamOrderedItems', teamId, 'teamRoles');
          const unsubscribeTeamRoles = onSnapshot(teamRolesCol, (teamRolesSnapshot) => {
            teamRolesSnapshot.docs.forEach(roleDoc => {
              const stepsCol = collection(db, 'workflow', workflowId, 'teamOrderedItems', teamId, 'teamRoles', roleDoc.id, 'steps');
              let q;
              if (today) {
                // For today's tasks, filter by dueDate only to avoid composite index requirement
                q = query(stepsCol, where('dueDate', '<=', new Date().toISOString()));
              } else {
                q = query(stepsCol, orderBy('stepNumber', 'asc'));
              }
              const unsubscribeSteps = onSnapshot(q, (stepsSnapshot) => {
                const newSteps = stepsSnapshot.docs
                  .filter(doc => today ? doc.data().progress !== '048d7072-5f3e-11ec-bf63-0242ac130002' : true)
                  .map(doc => ({
                  id: doc.data().key,
                  title: doc.data().actionName || '',
                  description: doc.data().hint || '',
                  columnId: doc.data().progress ? (columns[doc.data().progress] ? columns[doc.data().progress] : columns[0]) : columns[0],
                  ordinalId: parseInt(doc.data().ordinalId) || 0,
                  stepNumber: doc.data().stepNumber || 0,
                  type: CardTypesEnum.TEAM,
                  teamName: roleDoc.data().teamName || '',
                  teamId: teamId,
                  projectId: basicRequirementId,
                  workflowId: workflowId,
                  priority: doc.data().priority || 'low',
                  assigneeId: doc.data().assignees?.[0] || '0',
                  reporterId: doc.data().reporterId || '0',
                  labels: doc.data().labels || [],
                  environment: doc.data().environment || 'development',
                  startDate: doc.data().startDate || new Date().toISOString(),
                  dueDate: doc.data().dueDate || new Date().toISOString(),
                  createdAt: doc.data().createdAt || new Date().toISOString(),
                  updatedAt: doc.data().updatedAt || new Date().toISOString(),
                  chatFieldsArray: roleDoc.data().chatFieldsArray || []
                } as Card));

                // Remove old steps for this team and role before adding new ones
                allSteps = allSteps.filter(step => !(step.teamId === teamId));
                allSteps.push(...newSteps);
                subscriber.next([...allSteps]);
              }, (error) => subscriber.error(error));
              unsubscribes.push(unsubscribeSteps);
            });
          }, (error) => subscriber.error(error));
          unsubscribes.push(unsubscribeTeamRoles);
        });

        // Add workflow steps
        const workflowStepsCol = collection(db, 'workflow', workflowId, 'basicRequirement', basicRequirementId, 'steps');
        let workflowStepsQuery;
        if (today) {
          // For today's tasks, filter by dueDate only to avoid composite index requirement
          workflowStepsQuery = query(workflowStepsCol, where('dueDate', '<=', new Date().toISOString()));
        } else {
          workflowStepsQuery = query(workflowStepsCol, orderBy('stepNumber', 'asc'));
        }
        const unsubscribeWorkflowSteps = onSnapshot(workflowStepsQuery, (snapshot) => {
          const workflowSteps = snapshot.docs
            .filter(doc => today ? doc.data().progress !== '048d7072-5f3e-11ec-bf63-0242ac130002' : true)
            .map(doc => ({
            id: doc.data().key,
            title: doc.data().actionName || '',
            description: doc.data().hint || '',
            columnId: doc.data().progress ? (columns[doc.data().progress] ? columns[doc.data().progress] : columns[0]) : columns[0],
            ordinalId: parseInt(doc.data().ordinalId) || 0,
            stepNumber: doc.data().stepNumber || 0,
            type: CardTypesEnum.STORY,
            teamName: 'Basic Requirement',
            teamId: '0',
            projectId: basicRequirementId,
            workflowId: workflowId,
            priority: doc.data().priority || 'low',
            assigneeId: doc.data().assignees?.[0] || '0',
            reporterId: doc.data().reporterId || '0',
            labels: doc.data().labels || [],
            environment: doc.data().environment || 'development',
            startDate: doc.data().startDate || new Date().toISOString(),
            dueDate: doc.data().dueDate || new Date().toISOString(),
            createdAt: doc.data().createdAt || new Date().toISOString(),
            updatedAt: doc.data().updatedAt || new Date().toISOString(),
            chatFieldsArray: doc.data().chatFieldsArray || []
          } as Card));

          // Remove old workflow steps before adding new ones
          allSteps = allSteps.filter(step => step.type !== CardTypesEnum.STORY);
          allSteps.push(...workflowSteps);
          subscriber.next([...allSteps]);
        }, (error) => subscriber.error(error));
        unsubscribes.push(unsubscribeWorkflowSteps);
      });

      return () => unsubscribes.forEach(unsubscribe => unsubscribe());
    });
  }

  getParam(param: string): Observable<string> {
    return this.activatedRoute.queryParams.pipe(
      map(params => params[param] || ''),
      takeUntilDestroyed(this)
    );
  }

  getBoardColumns(): Observable<Array<Column>> {
    const apiUrl = `./assets/responses/columns.json`;

    return this.httpClient.get(apiUrl).pipe(
      map(r => r as Column[]),
      delay(1000)
    );
  }
  
  getBoardCards(): Observable<Array<Card>> {
    return combineLatest([
      this.getParam('projectId'),
      this.getParam('workflowId')
    ]).pipe(
      switchMap(([projectId, workflowId]) => {
        // Check if parameters are empty strings or missing
        if (!projectId || !workflowId || projectId.trim() === '' || workflowId.trim() === '') {
          const storedWorkflow = localStorage.getItem('generatedWorkflow');
          if (storedWorkflow) {
            const workflow = JSON.parse(storedWorkflow);
            const allCards = [
              ...workflow.teams.flatMap((team: any) => team.steps),
              ...workflow.steps
            ];
            return of(allCards);
          }
          // Return empty array if no localStorage data and no valid parameters
          return of([]);
        }
        return from(this.getFirebaseWorkflowSteps(db, workflowId, projectId));
      })
    );
  }

  getTodayCards(workflowId: string, projectId: string): Observable<Array<Card>> {
    // Check if parameters are empty strings or missing
    if (!projectId || !workflowId || projectId.trim() === '' || workflowId.trim() === '') {
      const storedWorkflow = localStorage.getItem('generatedWorkflow');
      if (storedWorkflow) {
        const workflow = JSON.parse(storedWorkflow);
        const allCards = [
          ...workflow.teams.flatMap((team: any) => team.steps),
          ...workflow.steps
        ];
        return of(allCards);
      }
      // Return empty array if no localStorage data and no valid parameters
      return of([]);
    }
    return from(this.getFirebaseWorkflowSteps(db, workflowId, projectId, true));
  }

  async createCard(card: Card): Promise<Observable<unknown>> {
    try {
      if (!card.workflowId || !card.teamId) {
        return of({ error: 'Missing workflowId or teamId' });
      }

      const cardData = {
        key: card.id,
        actionName: card.title,
        hint: card.description,
        progress: columns.indexOf(card.columnId),
        stepNumber: card.stepNumber,
        ordinalId: card.ordinalId,
        assignees: card.assigneeId ? [card.assigneeId] : [],
        priority: card.priority,
        labels: card.labels,
        environment: card.environment,
        startDate: card.startDate,
        dueDate: card.dueDate,
        reporterId: card.reporterId,
        createdAt: card.createdAt,
        updatedAt: card.updatedAt
      };

      if (card.type === CardTypesEnum.STORY) {
        const stepsCol = collection(db, 'workflow', card.workflowId, 'basicRequirement', card.projectId, 'steps');
        await setDoc(doc(stepsCol), cardData);
      } else {
        // For team cards, create in the first team role found
        const teamRolesCol = collection(db, 'workflow', card.workflowId, 'teamOrderedItems', card.teamId, 'teamRoles');
        const teamRolesSnapshot = await getDocs(teamRolesCol);
        if (teamRolesSnapshot.docs.length > 0) {
          const firstRoleId = teamRolesSnapshot.docs[0].id;
          const stepsCol = collection(db, 'workflow', card.workflowId, 'teamOrderedItems', card.teamId, 'teamRoles', firstRoleId, 'steps');
          await setDoc(doc(stepsCol), cardData);
        }
      }
      return of({ success: true });
    } catch (error) {
      return of({ error });
    }
  }

  async updateCard(card: PartialCard): Promise<Observable<unknown>> {
    const projectId = card.projectId ?? await firstValueFrom(this.getParam('projectId'));
    const workflowId = card.workflowId ?? await firstValueFrom(this.getParam('workflowId'));
    const type = card.type ?? await firstValueFrom(this.getParam('type'));
    const teamId = card.teamId ?? await firstValueFrom(this.getParam('teamId'));
    let docRef: any;
    let userAssignment = false;

    try {
      if (type === CardTypesEnum.STORY) {
        const stepsCol = collection(db, 'workflow', workflowId, 'basicRequirement', projectId, 'steps');
        const q = query(stepsCol, where('key', '==', card.id));
        const querySnapshot = await getDocs(q);
        docRef = querySnapshot.docs[0]?.ref;
      } else {
        const teamRolesCol = collection(db, 'workflow', workflowId, 'teamOrderedItems', teamId, 'teamRoles');
        const teamRolesSnapshot = await getDocs(teamRolesCol);
        for (const roleDoc of teamRolesSnapshot.docs) {
          const stepsCol = collection(db, 'workflow', workflowId, 'teamOrderedItems', teamId, 'teamRoles', roleDoc.id, 'steps');
          const q = query(stepsCol, where('key', '==', card.id));
          const querySnapshot = await getDocs(q);
          if (querySnapshot.docs[0]?.ref) {
            docRef = querySnapshot.docs[0]?.ref;
            break;
          }
        }
      }
      
      if (!docRef) {
        return of({});
      }

      const updateData: {
        actionName?: string;
        hint?: string;
        progress?: number;
        assignees?: string[];
        priority?: string;
        stepNumber?: number;
        labels?: string[];
        environment?: string;
        startDate?: string;
        dueDate?: string;
        reporterId?: string;
      } = {};

      if (card.title) {
        updateData['actionName'] = card.title;
      }
      if (card.columnId) {
        updateData['progress'] = columns.indexOf(card.columnId);
      }
      if (card.assigneeId) {
        userAssignment = true;
        updateData['assignees'] = [card.assigneeId];
      }
      if (card.priority) {
        updateData['priority'] = card.priority;
      }
      if (card.stepNumber) {
        updateData['stepNumber'] = card.stepNumber;
      }
      if (card.labels) {
        updateData['labels'] = card.labels;
      }
      if (card.startDate) {
        updateData['startDate'] = card.startDate;
      }
      if (card.dueDate) {
        updateData['dueDate'] = card.dueDate;
      }
      if (card.reporterId) {
        updateData['reporterId'] = card.reporterId;
      }
      if (card.title) {
        updateData['actionName'] = card.title;
      }
      if (card.description) {
        updateData['hint'] = card.description;
      }
      if (card.environment) {
        updateData['environment'] = card.environment;
      }

      if (Object.keys(updateData).length > 0) {
        await updateDoc(docRef, updateData);
      }

      if (userAssignment && card.assigneeId) {
        try {
          // Update assignments collection
          const assignmentsRef = doc(db, 'assignments', card.assigneeId);
          const assignmentsDoc = await getDoc(assignmentsRef);
          const existingWorkflowIDs = assignmentsDoc.exists() ? assignmentsDoc.data().workflowIDs || [] : [];
          
          // Only add workflowId if it doesn't exist
          if (!existingWorkflowIDs.includes(workflowId)) {
            const assignmentsData = {
              workflowIDs: [...existingWorkflowIDs, workflowId]
            };
            await updateDoc(assignmentsRef, assignmentsData);
          }

          // Update workflow assignments
          const workflowAssignmentsRef = doc(db, 'workflow', workflowId);
          const workflowAssignmentsDoc = await getDoc(workflowAssignmentsRef);
          const existingWorkflowAssignments = workflowAssignmentsDoc.exists() ? workflowAssignmentsDoc.data().assigned_to || [] : [];
          
          // Only add assignee if it doesn't exist
          if (!existingWorkflowAssignments.includes(card.assigneeId)) {
            const workflowAssignmentsData = {
              assigned_to: [...existingWorkflowAssignments, card.assigneeId]
            };
            await updateDoc(workflowAssignmentsRef, workflowAssignmentsData);
          }

          // Update userPrivileges collection
          const userPrivilegeCol = collection(db, 'workflow', workflowId, 'userPrivileges');
          const q = query(userPrivilegeCol, where('userId', '==', card.assigneeId));
          const userPrivilegesSnapshot = await getDocs(q);
          const existingUserPrivilege = userPrivilegesSnapshot.docs[0]?.ref;
          if (!existingUserPrivilege) {
            const userPrivilegeData = {
              userId: card.assigneeId,
              taskPrivileges: {
                add: true,
                assign: true,
                edit: true,
                remove: true
              }
            };
            await setDoc(doc(userPrivilegeCol), userPrivilegeData);
          }
        } catch (error) {
          console.error('Error updating assignments:', error);
          // Continue with the card update even if assignment update fails
        }
      }

      return of({ success: true });
    } catch (error) {
      return of({ error });
    }
  }

  async deleteCard(card: Card): Promise<Observable<unknown>> {
    try {
      if (!card.workflowId || !card.teamId) {
        return of({ error: 'Missing workflowId or teamId' });
      }

      if (card.type === CardTypesEnum.STORY) {
        const stepsCol = collection(db, 'workflow', card.workflowId, 'basicRequirement', card.projectId, 'steps');
        const q = query(stepsCol, where('key', '==', card.id));
        const querySnapshot = await getDocs(q);
        if (querySnapshot.docs[0]?.ref) {
          await deleteDoc(querySnapshot.docs[0].ref);
        }
      } else {
        const teamRolesCol = collection(db, 'workflow', card.workflowId, 'teamOrderedItems', card.teamId, 'teamRoles');
        const teamRolesSnapshot = await getDocs(teamRolesCol);
        for (const roleDoc of teamRolesSnapshot.docs) {
          const stepsCol = collection(db, 'workflow', card.workflowId, 'teamOrderedItems', card.teamId, 'teamRoles', roleDoc.id, 'steps');
          const q = query(stepsCol, where('key', '==', card.id));
          const querySnapshot = await getDocs(q);
          if (querySnapshot.docs[0]?.ref) {
            await deleteDoc(querySnapshot.docs[0].ref);
          }
        }
      }

      return of({ success: true });
    } catch (error) {
      return of({ error });
    }
  }

  getLabels(): Observable<Array<string>> {
    const apiUrl = `./assets/responses/labels.json`;

    return this.httpClient.get(apiUrl).pipe(
      map(r => r as string[]),
      delay(1000)
    );
  }

  getComments(): Observable<Array<Comment>> {
    return this.store.pipe(select(fromStore.allCards)).pipe(
      map(cards => {
        const comments: Array<Comment> = [];
        cards.forEach(card => {
          if (card.chatFieldsArray) {
            card.chatFieldsArray.forEach(chatField => {
              comments.push({
                id: chatField.id,
                content: chatField.inputFieldKey,
                uid: chatField.inputFieldKey,
                cardId: card.id,
                createdAt: chatField.timestamp
              });
            });
          }
        });
        return comments;
      })
    );
  }

  addComment(comment: Comment): Observable<unknown> {
    return of({}).pipe(
      delay(1000)
    );
  }
}
