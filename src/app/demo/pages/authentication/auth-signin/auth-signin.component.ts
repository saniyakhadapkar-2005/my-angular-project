import { Component } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { AuthenticationService } from '../../../../theme/shared/service/authentication.service'; // Updated import
import { HttpClientModule } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
@Component({
  selector: 'app-auth-signin',
  standalone: true,
  imports: [RouterModule, HttpClientModule, ReactiveFormsModule, CommonModule],
  templateUrl: './auth-signin.component.html',
  styleUrls: ['./auth-signin.component.scss'],
  providers: [AuthenticationService]
})
export default class AuthSigninComponent {
  username: string = '';
  password: string = '';
  myForm: FormGroup;
  roles = ['USER', 'CATERER']; // The available roles

  constructor(
    private authenticationService: AuthenticationService,
    private router: Router,
    private toastr: ToastrService
  ) {
    // Define the form model with form controls and their validators
    this.myForm = new FormGroup({
      username: new FormControl('', [Validators.required, Validators.minLength(3)]),
      password: new FormControl('', [Validators.required, Validators.minLength(6)]),
      role: new FormControl('', [Validators.required])
    });
  } // Updated constructor

  // Method to handle login form submission
  onLogin(): void {
    console.log(this.myForm.value);
    const data = this.myForm.value;
    console.log(`test: `, data);
    if (!this.myForm.valid) {
      console.log('Form is invalid');
      return;
    }
    this.authenticationService.login(data.username, data.password, data.role).subscribe({
      next: (response) => {
        if (response?.success) {
          localStorage.removeItem('dateSelected');
          localStorage.setItem('role', response?.role);
          localStorage.setItem('token', response?.token);
          localStorage.setItem('id', response?.id);
          localStorage.setItem('address', response?.address);
          if (response?.role === 'CATERER') {
            this.router.navigate(['/caterers-menu']);
          }
          if (response?.role === 'USER') {
            this.router.navigate(['/caterers-select']);
          }
        } else {
          this.toastr.error(response?.message, 'Error!');
        }
        // Handle successful login
        console.log('Login successful', response);
      },
      error: (error) => {
        // Handle login error
        console.error('Login failed', error);
      }
    });
  }
}
