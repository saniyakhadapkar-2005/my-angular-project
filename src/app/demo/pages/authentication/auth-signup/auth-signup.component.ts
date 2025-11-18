import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthenticationService } from '../../../../theme/shared/service/authentication.service'; // Updated import
import { HttpClientModule } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
@Component({
  selector: 'app-auth-signup',
  standalone: true,
  imports: [RouterModule, HttpClientModule, ReactiveFormsModule, CommonModule],
  templateUrl: './auth-signup.component.html',
  styleUrls: ['./auth-signup.component.scss'],
  providers: [AuthenticationService]
})
export default class AuthSignupComponent {
  myForm: FormGroup;
  roles = ['USER', 'CATERER', 'ADMIN']; // The available roles

  constructor(
    private authenticationService: AuthenticationService,
    private toastr: ToastrService
  ) {
    // Define the form model with form controls and their validators
    this.myForm = new FormGroup(
      {
        username: new FormControl('', [Validators.required, Validators.minLength(3)]),
        password: new FormControl('', [
          Validators.required,
          Validators.minLength(6),
          Validators.pattern('^(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*]).+$')
        ]),
        confirmPassword: new FormControl('', [Validators.required, Validators.minLength(6)]),
        role: new FormControl('', [Validators.required]),
        address: new FormControl(''),
        caterername: new FormControl('')
      },
      { validators: this.passwordMatchValidator }
    );
    this.myForm.get('role')?.valueChanges.subscribe((role) => {
      const addressControl = this.myForm.get('address');
      const catererControl = this.myForm.get('caterername');

      if (role === 'USER') {
        addressControl?.setValidators([Validators.required]);
        catererControl?.clearValidators();
      } else if (role === 'CATERER') {
        catererControl?.setValidators([Validators.required]);
        addressControl?.clearValidators();
      } else {
        // Clear validators for both if role doesn't match
        addressControl?.clearValidators();
        catererControl?.clearValidators();
      }

      addressControl?.updateValueAndValidity();
      catererControl?.updateValueAndValidity();
    });
  }

  // Custom validator to check if the password and confirm password match
  passwordMatchValidator(control: FormGroup): { [key: string]: boolean } | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordMismatch: true }; // Return error if passwords don't match
    }
    return null; // No error if passwords match
  }

  // Method to handle login form submission
  onSignUp(): void {
    console.log(this.myForm.value);
    const data = this.myForm.value;
    if (!this.myForm.valid) {
      this.toastr.error('Make sure to fill out all the info in the form before you submit it!', 'Error!');
      return;
    }
    if (this.myForm.value.role === 'CATERER') {
      data.address = null;
    } else {
      data.caterername = null;
    }
    this.authenticationService.signUp(data).subscribe({
      next: (response) => {
        // Handle successful login
        if (response?.success === false) {
          this.toastr.error(response?.message, 'Error!');
        }
        if (response?.success === true) {
          this.myForm.reset();
          this.toastr.success(response?.message, 'Success!');
        }
      },
      error: (error) => {
        // Handle login error
        console.error('Login failed', error);
      }
    });
  }
}
