import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@app/shared/utils';

import { filter, delay, map } from 'rxjs/operators';
import { Observable, of, from, combineLatest, firstValueFrom } from 'rxjs';

import { Project, PartialProject } from '@app/core/interfaces';
import { UserService } from './user.service';
import { initializeApp } from "firebase/app";
import { collection, Firestore, query, where, documentId, onSnapshot, initializeFirestore, CACHE_SIZE_UNLIMITED, doc, writeBatch, getDoc, updateDoc } from 'firebase/firestore';
import { nanoid } from 'nanoid';

const app = initializeApp(environment.firebaseConfig);
const db = initializeFirestore(app, {
  cacheSizeBytes: CACHE_SIZE_UNLIMITED
});

@Injectable({ providedIn: 'root' })
export class WorkflowService {
  constructor(
    private activatedRoute: ActivatedRoute,
    private userService: UserService
  ) {}

  getFirebaseWorkflow(db: Firestore, workflowId: string): Observable<Partial<Project>[]> {
    return new Observable(subscriber => {
      const basicRequirementsCol = collection(db, 'workflow', workflowId, 'basicRequirement');
      const unsubscribe = onSnapshot(basicRequirementsCol, (snapshot) => {
        const basicRequirementList = snapshot.docs.map(doc => ({
          id: doc.id,
          workflow_id: workflowId,
          title: doc.data().enquiryName,
          ...doc.data()
        } as Partial<Project>));
        subscriber.next(basicRequirementList);
      }, (error) => {
        subscriber.error(error);
      });

      return () => unsubscribe();
    });
  }

  getFirebaseWorkflowUserPrivilege(db: Firestore, workflowId: string): Observable<any> {
    return new Observable(subscriber => {
      this.userService.getUserFromLocalStorage().then(user => {
        if (!user) {
          subscriber.next({});
          return;
        }
        const userPrivilegeCol = collection(db, 'workflow', workflowId, 'userPrivileges');
        const q = query(userPrivilegeCol, where('userId', '==', user.id));
        onSnapshot(q, (snapshot) => {
          const userPrivilegeList = snapshot.docs.map(doc => ({
            id: doc.data().userId || doc.data().email,
            ...doc.data()
          }));
          if (userPrivilegeList.length > 0) {
            subscriber.next(userPrivilegeList[0]);
          } else {
            const q = query(userPrivilegeCol, where('email', '==', user.email));
            onSnapshot(q, (snapshot) => {
              const userPrivilegeList = snapshot.docs.map(doc => ({
                id: doc.data().userId || doc.data().email,
                ...doc.data()
              }));
              if (userPrivilegeList.length > 0) {
                subscriber.next(userPrivilegeList[0]);
              } else {
                subscriber.next({});
              }
            });
          }
        }, (error) => {
          subscriber.error(error);
        });
      });
    });
  }

  getFirebaseWorkflowAllUserPrivilege(workflowId: string): Observable<any> {
    return new Observable(subscriber => {
      this.userService.getUserFromLocalStorage().then(user => {
        if (!user) {
          subscriber.next({});
          return;
        }
        const userPrivilegeCol = collection(db, 'workflow', workflowId, 'userPrivileges');
        onSnapshot(userPrivilegeCol, (snapshot) => {
          const userPrivilegeList = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          subscriber.next(userPrivilegeList);
        }, (error) => {
          subscriber.error(error);
        });
      });
    });
  }

  getFirebaseWorkflowUserPrivilegeByUserId(workflowId: string, userId: string): Observable<any> {
    return new Observable(subscriber => {
      this.userService.getUserFromLocalStorage().then(user => {
        if (!user) {
          subscriber.next({});
          return;
        }
        const userPrivilegeCol = collection(db, 'workflow', workflowId, 'userPrivileges');
        const q = query(userPrivilegeCol, where('userId', '==', userId));
        onSnapshot(q, (snapshot) => {
          const userPrivilege = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          subscriber.next(userPrivilege[0] || []);
        }, (error) => {
          subscriber.error(error);
        });
      });
    });
  }

  updateFirebaseWorkflowUserPrivilege(workflowId: string, userPrivilegeId: string, permissions: string, status: boolean) {
    const userPrivilegeRef = doc(db, 'workflow', workflowId, 'userPrivileges', userPrivilegeId);
    return updateDoc(userPrivilegeRef, {
      [`taskPrivileges.${permissions}`]: status
    });
  }

  updateFirebaseWorkflowUserAdminPrivilege(workflowId: string, userPrivilegeId: string, status: boolean) {
    const userPrivilegeRef = doc(db, 'workflow', workflowId, 'userPrivileges', userPrivilegeId);
    return updateDoc(userPrivilegeRef, {
      isAdmin: status
    });
  }

  getFirebaseAssignments(db: Firestore): Observable<string[]> {
    return new Observable(subscriber => {
      this.userService.getUserFromLocalStorage().then(user => {
        if (!user) {
          subscriber.next([]);
          return;
        }

        const assignmentsCol = collection(db, 'assignments');
        const q = query(assignmentsCol, where(documentId(), '==', user.id));
        
        const unsubscribe = onSnapshot(q, (snapshot) => {
          const assignmentsList = snapshot.docs.map(doc => doc.data().workflowIDs);
          subscriber.next(assignmentsList[0] || []);
        }, (error) => {
          subscriber.error(error);
        });

        return () => unsubscribe();
      });
    });
  }

  getFirebaseWorkflowBasicRequirements(db: Firestore, page: number = 0): Observable<Partial<Project>[]> {
    return new Observable(subscriber => {
      this.getFirebaseAssignments(db).subscribe(async workflows => {
        const workflowsToProcess = workflows;//.slice(page * 5, (page + 1) * 5);
        
        if (workflowsToProcess.length === 0) {
          subscriber.next([]);
          return;
        }

        const currentUser = await this.userService.getUserFromLocalStorage();
        const userId = currentUser?.id || '';

        const queries = workflowsToProcess.map((workflowId: string) => {
          const basicDetailsDoc = doc(db, 'workflow', workflowId);
          const basicRequirementsCol = collection(db, 'workflow', workflowId, 'basicRequirement');
          return new Observable<Partial<Project>[]>(sub => {
            // First get the basic details from workflow/{workflowId}
            const basicDetailsUnsubscribe = onSnapshot(basicDetailsDoc, (basicDetailsSnapshot) => {
              const basicDetails = basicDetailsSnapshot.data() || {};
              const status = basicDetails.status || 'active';
              const createdBy = basicDetails.created_by || userId;
              if (userId === createdBy || status === 'active') {
                // Then get the requirements
                const requirementsUnsubscribe = onSnapshot(basicRequirementsCol, (requirementsSnapshot) => {
                  const docs = requirementsSnapshot.docs.map((doc: any) => ({
                    id: doc.id,
                    workflow_id: workflowId,
                    title: doc.data().enquiryName,
                    description: doc.data().description || '',
                    // Add basic details from workflow/{workflowId}
                    status: basicDetails.status || 'active',
                    assigneeId: basicDetails.assigned_to || [],
                    createdAt: basicDetails.created_at || new Date().toISOString(),
                    reporterId: basicDetails.created_by || '0'
                  } as Partial<Project>));
                  sub.next(docs);
                }, (error) => {
                  sub.error(error);
                });
                return () => requirementsUnsubscribe();
              } else {
                sub.next([]);
                return () => {};
              }
            }, (error) => {
              sub.error(error);
            });

            return () => basicDetailsUnsubscribe();
          });
        });

        // Combine all observables
        const combined$ = combineLatest(queries).pipe(
          map(results => results.reduce((acc, curr) => acc.concat(curr), []))
        );

        const subscription = combined$.subscribe({
          next: (data) => subscriber.next(data),
          error: (error) => subscriber.error(error)
        });

        return () => subscription.unsubscribe();
      });
    });
  }

  getFirebaseTeamIDs(db: Firestore, workflowId: string): Observable<any[]> {
    return new Observable(subscriber => {
      // Validate workflowId to prevent Firebase collection reference errors
      if (!workflowId || workflowId.trim() === '') {
        subscriber.next([]);
        subscriber.complete();
        return () => {};
      }

      const teamsCol = collection(db, 'workflow', workflowId, 'teamOrderedItems');
      const unsubscribe = onSnapshot(teamsCol, (snapshot) => {
        const teamsList = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        subscriber.next(teamsList);
      }, (error) => {
        subscriber.error(error);
      });

      return () => unsubscribe();
    });
  }

  getParam(param: string): Observable<string> {
    return this.activatedRoute.queryParams.pipe(
      filter(params => params && params[param]),
      map(params => params[param]),
      takeUntilDestroyed(this)
    );
  }

  getBoardProjects(): Observable<Array<Project>> {
    return from(this.getFirebaseWorkflowBasicRequirements(db)).pipe(
      map((workflows: Array<Partial<Project>>) => workflows.map(workflow => ({
        id: workflow.id,
        workflow_id: workflow.workflow_id,
        title: workflow.title || 'Untitled',
        status: workflow.status || 'active',
        assigneeId: workflow.assigneeId || '0',
        reporterId: workflow.reporterId || '0',
        createdAt: workflow.createdAt || new Date().toISOString(),
        teams: workflow.teams || []
      } as Project)))
    );
  }

  getWorkflowTopics(db: Firestore): Observable<any[]> {
    return new Observable(subscriber => {
      const topicsCol = collection(db, 'globalRequirements');
      const unsubscribe = onSnapshot(topicsCol, (snapshot) => {
        const topicsList = snapshot.docs.map(doc => ({
          id: doc.id,
          title: doc.data().description,
          description: doc.data().startFrom,
          prompt: doc.data().aiUnderstandingText
        }));
        subscriber.next(topicsList);
      }, (error) => {
        subscriber.error(error);
      });

      return () => unsubscribe();
    });
  }

  async getProjectById(workflowId: string): Promise<Project> {
    const localWorkflowId = localStorage.getItem('workflowId');
    if (workflowId && workflowId !== localWorkflowId) {
      const workflows = await firstValueFrom(this.getFirebaseWorkflow(db, workflowId));
      const teams = await firstValueFrom(this.getFirebaseTeamIDs(db, workflowId));
      const userPrivilege = await firstValueFrom(this.getFirebaseWorkflowUserPrivilege(db, workflowId));
      const found = workflows.find((workflow: Partial<Project>) => workflow.workflow_id === workflowId);
      if (found) {
        return {
          id: found.id || workflowId,
          workflow_id: found.workflow_id || '',
          title: found.title || 'Untitled',
          description: found.description || '',
          status: found.status || 'active',
          priority: found.priority || 'low',
          assigneeId: found.assigneeId || [],
          reporterId: found.reporterId || '0',
          labels: found.labels || [],
          environment: found.environment || 'development',
          startDate: found.startDate || new Date().toISOString(),
          dueDate: found.dueDate || new Date().toISOString(),
          createdAt: found.createdAt || new Date().toISOString(),
          updatedAt: found.updatedAt || new Date().toISOString(),
          teams: teams,
          userPrivilege: userPrivilege
        };
      }
    }
    const generatedWorkflow = JSON.parse(localStorage.getItem('generatedWorkflow') || '{}');
    const project = generatedWorkflow.project;
    return {
      id: project.id,
      workflow_id: project.id,
      title: project.title,
      description: project.description,
      status: project.status,
      priority: project.priority,
      assigneeId: project.assigneeId,
      reporterId: project.reporterId,
      labels: project.labels,
      environment: project.environment,
      startDate: project.startDate,
      dueDate: project.dueDate,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      teams: generatedWorkflow.teams.map((team: any) => ({
        id: team.id,
        teamName: {value: team.name},
        description: team.description,
        createdAt: team.createdAt,
        updatedAt: team.updatedAt,
      }))
    };
  }

  updateProject(project: PartialProject): Observable<unknown> {
    return new Observable(subscriber => {
      (async () => {
        const batch = writeBatch(db);
        
        // Update workflow document
        const workflowRef = doc(db, 'workflow', project.workflow_id);
        const workflowDoc = await getDoc(workflowRef);
        
        if (workflowDoc.exists()) {
          // Update basic requirement document
          const basicRequirementRef = doc(db, 'workflow', project.workflow_id, 'basicRequirement', project.id);
          batch.update(basicRequirementRef, {
            enquiryName: project.title,
            updated_at: new Date().toISOString()
          });
        }
        
        batch.commit()
          .then(() => {
            subscriber.next({ success: true });
            subscriber.complete();
          })
          .catch(error => {
            subscriber.error(error);
          });
      })();
    });
  }

  createProject(project: Project, teams: any[], steps: any[]): Observable<unknown> {
    return new Observable(subscriber => {
      // Add to assignments collection for the user
      this.userService.getUserFromLocalStorage().then(async user => {

        // Generate new IDs
        const workflowId = nanoid();
        const projectId = nanoid();

        const reporterId = user?.id || '0';

        const workflowRef = doc(db, 'workflow', workflowId);
        const basicRequirementRef = doc(db, 'workflow', workflowId, 'basicRequirement', projectId);

        // Create workflow document
        const workflowData = {
          status: project.status,
          assigned_to: [project.assigneeId],
          created_by: reporterId,
          created_at: project.createdAt,
          updated_at: project.updatedAt
        };

        // Create basic requirement document
        const basicRequirementData = {
          enquiryName: project.title,
          description: project.description,
          status: project.status,
          priority: project.priority,
          assigneeId: project.assigneeId,
          reporterId: reporterId,
          labels: project.labels,
          environment: project.environment,
          startDate: project.startDate,
          dueDate: project.dueDate,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt
        };

        // Create steps collection
        const stepsRef = collection(db, 'workflow', workflowId, 'basicRequirement', projectId, 'steps');
        const stepsData = steps.map(step => ({
          key: nanoid(),
          actionName: step.title,
          hint: step.description,
          progress: step.columnId,
          ordinalId: step.ordinalId,
          stepNumber: step.stepNumber,
          priority: step.priority,
          assignees: [step.assigneeId],
          reporterId: reporterId,
          environment: step.environment,
          createdAt: step.createdAt,
          updatedAt: step.updatedAt,
          chatFieldsArray: []
        }));

        // Use batch write to ensure all documents are created atomically
        const batch = writeBatch(db);
        
        // Add workflow document
        batch.set(workflowRef, workflowData);
        
        // Add basic requirement document
        batch.set(basicRequirementRef, basicRequirementData);

        // Add steps
        stepsData.forEach(step => {
          const stepRef = doc(stepsRef);
          batch.set(stepRef, step);
        });

        // Create teamOrderedItems collection
        const teamsRef = collection(db, 'workflow', workflowId, 'teamOrderedItems');
        // Add teams and their roles
        teams.forEach(team => {
          const teamId = nanoid();
          const teamRef = doc(teamsRef, teamId);
          batch.set(teamRef, {
            teamName: {
              key: nanoid(),
              value: team.name
            },
            teamRoles: {
              0: {
                key: nanoid(),
                teamName: team.name,
                roleName: team.description
              }
            },
            createdAt: team.createdAt,
            updatedAt: team.updatedAt
          });

          // Create teamRoles collection for each team
          const teamRolesRef = collection(db, 'workflow', workflowId, 'teamOrderedItems', teamId, 'teamRoles');

          const roleId = nanoid();
          const roleRef = doc(teamRolesRef, roleId);
          batch.set(roleRef, {
            teamName: team.name,
            roleName: team.description
          });

          // Create steps collection for each role
          const roleStepsRef = collection(db, 'workflow', workflowId, 'teamOrderedItems', teamId, 'teamRoles', roleId, 'steps');
          if (Array.isArray(team.steps)) {
            team.steps.forEach((step: {
              key: string;
              title: string; 
              description: string; 
              columnId: number; 
              ordinalId: number; 
              stepNumber: number; 
              type: string; 
              assigneeId: string; 
              environment: string; 
              createdAt: string; 
              updatedAt: string;
              priority: string;
              chatFieldsArray?: any[];
            }) => {
              const stepId = nanoid();
              const stepRef = doc(roleStepsRef, stepId);
              batch.set(stepRef, {
                key: nanoid(),
                actionName: step.title,
                hint: step.description,
                progress: step.columnId,
                ordinalId: step.ordinalId,
                stepNumber: step.stepNumber,
                priority: step.priority,
                assignees: [step.assigneeId],
                reporterId: reporterId,
                environment: step.environment,
                createdAt: step.createdAt,
                updatedAt: step.updatedAt,
                chatFieldsArray: []
              });
            });
          }
        });
        if (user?.id) {
          const assignmentsRef = doc(db, 'assignments', user.id);
          const assignmentsDoc = await getDoc(assignmentsRef);
          const existingWorkflowIDs = assignmentsDoc.exists() ? assignmentsDoc.data().workflowIDs || [] : [];
          const assignmentsData = {
            workflowIDs: [...existingWorkflowIDs, workflowId]
          };
          batch.set(assignmentsRef, assignmentsData, { merge: true });

          const userPrivilegeCol = collection(db, 'workflow', workflowId, 'userPrivileges');
          const userPrivilegeData = {
            userId: user.id,
            isSuperAdmin: true,
            isAdmin: true,
            taskPrivileges: {
              add: true,
              assign: true,
              edit: true,
              remove: true
            }
          };
          batch.set(doc(userPrivilegeCol), userPrivilegeData);
        }

        // Commit the batch
        batch.commit()
          .then(() => {
            subscriber.next({ 
              success: true,
              workflowId,
              projectId
            });
            subscriber.complete();
          })
          .catch(error => {
            subscriber.error(error);
          });
      });
    });
  }

  deleteWorkflow(workflowId: string): Observable<unknown> {
    return new Observable(subscriber => {
      (async () => {
        const batch = writeBatch(db);
        const projectRef = doc(db, 'workflow', workflowId);
        const projectDoc = await getDoc(projectRef);
        if (projectDoc.exists()) {
          batch.update(projectRef, { status: 'inactive' });
        }
        
        batch.commit()
          .then(() => {
            subscriber.next({ success: true });
            subscriber.complete();
          })
          .catch(error => {
            subscriber.error(error);
          });
      })();
    });
  }

  updateTeam(team: any): Observable<unknown> {
    return new Observable(subscriber => {
      (async () => {
        const batch = writeBatch(db);
        
        // Update team document
        const teamRef = doc(db, 'workflow', team.workflow_id, 'teamOrderedItems', team.id);
        batch.update(teamRef, {
          teamName: {
            value: team.teamName.value
          },
          updated_at: new Date().toISOString()
        });
        
        batch.commit()
          .then(() => {
            subscriber.next({ success: true });
            subscriber.complete();
          })
          .catch(error => {
            subscriber.error(error);
          });
      })();
    });
  }
}
