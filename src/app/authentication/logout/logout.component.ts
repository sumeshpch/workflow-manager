import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '@app/core/services/user.service';
@Component({
  selector: 'app-logout',
  templateUrl: './logout.component.html',
  styleUrl: './logout.component.scss',
  standalone: false
})
export class LogoutComponent {
  constructor(private router: Router, private userService: UserService) {
  }

  ngOnInit(): void {
    this.userService.logout().then(() => {
      localStorage.removeItem('currentUser');
      this.router.navigate(['/login']);
    }).catch((err: any) => {
      console.log('err', err);
    });
  }
}