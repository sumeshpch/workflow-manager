import { Component, OnInit, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { ActivatedRoute, Router } from '@angular/router';

import { tap, filter, map, take } from 'rxjs/operators';
import { Observable, from, combineLatest } from 'rxjs';
import { distinctUntilChanged } from 'rxjs/operators';

import { Destroyable, takeUntilDestroyed } from '@app/shared/utils';
import { User, Project } from '@app/core/interfaces';
import { UserService } from '@app/core/services/user.service';
import { SidebarService } from '@app/core/services/sidebar.service';

@Destroyable()
@Component({
    selector: 'app-sidebar',
    templateUrl: './sidebar.component.html',
    styleUrls: ['./sidebar.component.scss'],
    standalone: false
})
export class SidebarComponent implements OnInit, OnChanges {
  @Output() sidebarCollapsed = new EventEmitter<boolean>();
  currentUser$!: Observable<User | undefined>;
  projectId$!: Observable<string>;
  workflowId$!: Observable<string>;
  navItems = [
    { name: 'Home', path: 'home', icon: 'menu', selected: false },
    { name: 'My Tasks', path: 'projects', icon: 'projectPage', selected: false },
    { name: 'Task Board', path: 'task-board', icon: 'eye', selected: false },
  ];
  topbarMenuItems: Array<{ name: string, path: string, selected: boolean, params: any }> = [];
  isCollapsed = false;
  previousPath = '';
  projects: Array<Project> = [];
  constructor(
    private breakpointObserver: BreakpointObserver,
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private sidebarService: SidebarService
  ) {}

  ngOnInit(): void {
    this.loadProjects();
    this.currentUser$ = from(this.userService.getUserFromLocalStorage()).pipe(
      map(user => {
        return user || undefined;
      })
    );

    this.projectId$ = this.route.queryParams.pipe(
      map(params => params['projectId'] || ''),
      distinctUntilChanged()
    );
    this.workflowId$ = this.getParam('workflowId');

    this.route.url.pipe(takeUntilDestroyed(this)).subscribe(
      url => {
        // Reset all items to not selected
        this.navItems.forEach(item => item.selected = false);

        const currentPath = url[0].path as string;
        const selectedItem = this.navItems.find(item => item.path === currentPath);
        if (selectedItem) {
          selectedItem.selected = true;
        }
      }
    );

    // Subscribe to route changes to update navItems
    this.route.queryParams.pipe(
      takeUntilDestroyed(this)
    ).subscribe(() => {
      const currentPath = this.router.url;
      if (currentPath !== this.previousPath) {
        this.previousPath = currentPath;
        this.topbarMenuItems = [];
        this.updateNavItems(currentPath);
      }
    });

    // Subscribe to reload events
    this.sidebarService.reloadProjects$.pipe(
      takeUntilDestroyed(this)
    ).subscribe(() => {
      this.loadProjects();
    });

    this.breakpointObserver.observe([
      '(max-width: 959.98px)'
    ]).pipe(
      takeUntilDestroyed(this),
      tap(state => {
        this.isCollapsed = state.matches;
        this.sidebarCollapsed.emit(this.isCollapsed);
      })
    ).subscribe();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.loadProjects();
  }

  private loadProjects(): void {
    this.projects = localStorage.getItem('projects') ? JSON.parse(localStorage.getItem('projects') || '') : [];
  }

  private updateNavItems(currentPath: string): void {
    combineLatest([this.projectId$, this.workflowId$]).pipe(
      takeUntilDestroyed(this)
    ).subscribe(([projectId, workflowId]) => {
      if (projectId && workflowId) {
        this.topbarMenuItems = [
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
            name: 'Project Board',
            path: '/board',
            selected: (currentPath.includes('/board')),
            params: {}
          }
        ];
      }
    });
  }

  navigateTo(path: string | undefined) {
    if (path) {
      this.router.navigate([path]);
    }
  }

  gotoLink(link: string, params: any): void {
    this.router.navigate([link], { queryParams: params });
  }

  onToggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
    this.sidebarCollapsed.emit(this.isCollapsed);
  }

  getParam(param: string): Observable<string> {
    return this.route.queryParams.pipe(
      map(params => params[param] || ''),
      takeUntilDestroyed(this)
    );
  }

  getIconForMenuItem(name: string): string {
    switch (name) {
      case 'Project Details':
        return 'eye';
      case 'Project Board':
        return 'board';
      case 'Sign In':
        return 'signIn';
      case 'Sign Out':
        return 'signOut';
      default:
        return 'menu';
    }
  }
}