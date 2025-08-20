import { Component, OnInit } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

import { Store } from '@ngrx/store';
import { Observable, from, of, combineLatest } from 'rxjs';
import { tap, map, distinctUntilChanged } from 'rxjs/operators';

import * as fromStore from '@app/core/store';
import { User } from '@app/core/interfaces';
import { Destroyable, takeUntilDestroyed } from '@app/shared/utils';
import { ActivatedRoute } from '@angular/router';
import { UserService } from '@app/core/services/user.service';

@Destroyable()
@Component({
    selector: 'app-topbar',
    templateUrl: './topbar.component.html',
    styleUrls: ['./topbar.component.scss'],
    standalone: false
})
export class TopbarComponent implements OnInit {
  currentUser$!: Observable<User | undefined>;
  projectId$!: Observable<string>;
  workflowId$!: Observable<string>;
  collapsed = false;
  previousPath = '';

  topbarMenuItems: Array<{ name: string, path: string, selected: boolean, params: any }> = [];
  displayTopbarMenuItems: Array<{ name: string, path: string, selected: boolean, params: any }> = [];

  constructor(
    private store: Store<fromStore.AppState>,
    private breakpointObserver: BreakpointObserver,
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService
  ) {
  }

  ngOnInit(): void {
    this.projectId$ = this.route.queryParams.pipe(
      map(params => params['projectId'] || ''),
      distinctUntilChanged()
    );
    this.workflowId$ = this.getParam('workflowId');
    this.currentUser$ = from(this.userService.getUserFromLocalStorage()).pipe(
      map(user => user || undefined)
    );

    // Initial navigation check
    const currentPath = this.router.url;
    this.currentUser$.subscribe(user => {
      if (
        !user
        && !currentPath.includes('/generate-workflow')
        && !currentPath.includes('/authentication')
        && !currentPath.includes('/projects/details')
        && !currentPath.includes('/board')) {
        this.router.navigate(['/generate-workflow']);
      }
    });
  }

  gotoLink(link: string, params: any): void {
    this.router.navigate([link], { queryParams: params });
  }

  private updateNavItems(currentPath: string): void {
    combineLatest([this.projectId$, this.workflowId$]).pipe(
      takeUntilDestroyed(this)
    ).subscribe(([projectId, workflowId]) => {
      if (projectId && workflowId) {
        this.topbarMenuItems = [
          {
            name: 'Project Details',
            path: '/projects/details',
            selected: (currentPath.includes('/projects/details')),
            params: {
              projectId: projectId,
              workflowId: workflowId
            }
          },
          {
            name: 'Project Board',
            path: '/board',
            selected: (currentPath.includes('/board')),
            params: {
              projectId: projectId,
              workflowId: workflowId
            }
          }
        ];
      } else {
        this.topbarMenuItems = [
          {
            name: 'Project Details',
            path: '/projects/details',
            selected: (currentPath.includes('/projects/details')),
            params: {}
          },
          {
            name: 'Project Board',
            path: '/board',
            selected: (currentPath.includes('/board')),
            params: {}
          }
        ];
      }
      this.updateUserNavItems(currentPath);
    });
  }

  private updateUserNavItems(currentPath: string): void {
    this.currentUser$.subscribe(user => {
      if (user && !this.topbarMenuItems.find(item => item.name === 'Sign Out')) {
        this.topbarMenuItems.push({
          name: 'Sign Out',
          path: '/authentication/logout',
          selected: (currentPath.includes('/authentication/logout')),
          params: {}
        });
      }
      if (!user && !this.topbarMenuItems.find(item => item.name === 'Sign In')) {
        this.topbarMenuItems.push({
          name: 'Sign In',
          path: '/authentication/login',
          selected: (currentPath.includes('/authentication/login')),
          params: {}
        });
      }
      this.updateDisplayTopbarMenuItems();
    });
  }

  private updateDisplayTopbarMenuItems(): void {
    this.breakpointObserver.observe([
      Breakpoints.XSmall,
      Breakpoints.Small,
      Breakpoints.Medium,
      Breakpoints.Large,
    ]).pipe(
      takeUntilDestroyed(this),
      tap(state => {
        
        if (!this.topbarMenuItems || this.topbarMenuItems.length === 0) {
          this.displayTopbarMenuItems = [];
          return;
        }

        let itemsToShow = 7; // Default to large screen
        if (state.breakpoints[Breakpoints.XSmall]) {
          itemsToShow = 1;
        } else if (state.breakpoints[Breakpoints.Small]) {
          itemsToShow = 3;
        } else if (state.breakpoints[Breakpoints.Medium]) {
          itemsToShow = 5;
        }

        const slicedItems = this.topbarMenuItems.slice(0, itemsToShow);
        this.displayTopbarMenuItems = slicedItems;
      })
    ).subscribe();
  }

  getParam(param: string): Observable<string> {
    return this.route.queryParams.pipe(
      map(params => params[param] || ''),
      takeUntilDestroyed(this)
    );
  }

}
