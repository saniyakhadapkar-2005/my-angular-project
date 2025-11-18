import { Component } from '@angular/core';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { MenuService } from '../../theme/shared/service/menu.service';
import { HttpClientModule } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { NgForm } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
@Component({
  selector: 'app-details',
  standalone: true,
  imports: [SharedModule, HttpClientModule, RouterModule],
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.scss'],
  providers: [MenuService]
})
export default class detailsComponent {
  onSubmit(form: NgForm) {
    if (form.valid) {
      console.log(form.value);
    }
  }
}
