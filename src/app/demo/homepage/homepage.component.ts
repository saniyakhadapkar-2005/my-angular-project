import { Component } from '@angular/core';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { RouterModule, Router } from '@angular/router';
@Component({
  selector: 'app-homepage',
  standalone: true,
  imports: [SharedModule, RouterModule],
  templateUrl: './homepage.component.html',
  styleUrls: ['./homepage.component.scss']
})
export default class HomepageComponent {
  constructor(private router: Router) {}
  redirect(e) {
    if (e === 'in') {
      this.router.navigate(['/auth/signin']);
    } else {
      this.router.navigate(['/auth/signup']);
    }
  }
}
