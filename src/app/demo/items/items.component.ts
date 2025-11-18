import { Component, OnInit } from '@angular/core';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { MenuService } from '../../theme/shared/service/menu.service'; // Updated import\
import { HttpClientModule } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import html2canvas from 'html2canvas';
import { RouterModule, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormControl, FormGroup, ValidationErrors, Validators, AbstractControl } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
@Component({
  selector: 'app-items',
  standalone: true,
  imports: [SharedModule, HttpClientModule, RouterModule, ReactiveFormsModule],
  templateUrl: './items.component.html',
  styleUrls: ['./items.component.scss'],
  providers: [MenuService]
})
export default class ItemsComponent implements OnInit {
  fileError: string | null = null;
  mainMenu = [];
  selectedMenuId: number;
  selectedFile: File | null = null;
  uploadedFilePath: string = '';
  myForm: FormGroup;
  constructor(
    private menuService: MenuService,
    private toastr: ToastrService,
    private router: Router,
    private http: HttpClient
  ) {
    // Define the form model with form controls and their validators
    this.myForm = new FormGroup({
      name: new FormControl('', [Validators.required, Validators.minLength(3)]),
      description: new FormControl('', [Validators.required]),
      menuid: new FormControl('', [Validators.required]),
      image: new FormControl(null, [this.fileTypeValidator])
    });
  }

  fileTypeValidator(control: AbstractControl): ValidationErrors | null {
    const file = control.value;

    if (!file) {
      return { required: true }; // Error if no file selected
    }
    return null;
  }

  onSubmit() {
    const data = this.myForm.value;
    console.log(`test: `, data);
    if (!this.myForm.valid) {
      this.toastr.error(
        'Please provide a name, description, type, and upload a valid JPG or PNG image. All fields are required.',
        'Error!'
      );
      console.log('Form is invalid');
      return;
    }
    data['menuid'] = parseInt(data['menuid']);
    console.log(data);
    this.submitForm(data);
  }

  ngOnInit(): void {
    this.getMenu();
  }

  getMenu(): void {
    this.menuService.getMaineMenu().subscribe({
      next: (response) => {
        this.mainMenu = response;
        console.log(`data: `, response);
      },
      error: (error) => {
        // Handle login error
        console.error('Login failed', error);
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files?.[0];
      if (!file) return;
      const validTypes = ['image/jpeg', 'image/png'];
      if (!validTypes.includes(file.type)) {
        this.fileError = 'Only JPG and PNG files are allowed.';
        input.value = ''; // Clear the file input
      } else {
        this.fileError = null;
        // Proceed with file logic
        console.log('Selected file:', file);
      }
      this.selectedFile = file;
      console.log(`file: `, input.files[0]);
    }
  }

  submitForm(data): void {
    //if (!this.selectedFile || !this.selectedMenuId) return;
    const formData = new FormData();
    formData.append('file', this.selectedFile);
    //formData.append('menuId', this.selectedMenuId.toString());
    this.menuService.fileUpload(formData).subscribe({
      next: (response) => {
        data['image'] = response.filePath;
        console.log('Test: ', data);
        this.menuService.itemSave(data).subscribe({
          next: (response) => {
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
      },
      error: (error) => {
        // Handle login error
      }
    });
  }

  back() {
    this.router.navigate(['/caterers-menu']);
  }
}
