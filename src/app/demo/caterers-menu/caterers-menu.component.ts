import { Component, OnInit, AfterViewInit } from '@angular/core';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { MenuService } from '../../theme/shared/service/menu.service'; // Updated import\
import { HttpClientModule } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { RouterModule, Router } from '@angular/router';
import { CalendarComponent } from '../calendar/calendar.component';
@Component({
  selector: 'app-caterers-menu',
  standalone: true,
  imports: [SharedModule, HttpClientModule, RouterModule, CalendarComponent],
  templateUrl: './caterers-menu.component.html',
  styleUrls: ['./caterers-menu.component.scss'],
  providers: [MenuService]
})
export default class CaterersMenuComponent implements OnInit, AfterViewInit {
  imageServer = 'http://localhost:3000/api/employees/';
  selected = [];
  messages = [];
  menuData;
  catererId;
  userId;
  constructor(
    private menuService: MenuService,
    private toastr: ToastrService,
    private router: Router
  ) {
    if (localStorage.getItem('role') === 'CATERER') {
      this.catererId = localStorage.getItem('id');
      this.userId = null;
    }
  }

  selectedDate(data) {
    localStorage.setItem('time', JSON.stringify(data));
    console.log(data);
  }

  // check if the item are selected
  checked(item) {
    if (this.selected.indexOf(item) != -1) {
      return true;
    }
    return false;
  }

  ngAfterViewInit(): void {
    this.getUserData();
  }

  // when checkbox change, add/remove the item from the array
  onChange(checked, item) {
    console.log(checked, item);
    if (checked) {
      this.selected.push(item);
    } else {
      this.selected.splice(this.selected.indexOf(item), 1);
    }
  }

  save() {
    this.messages.push(this.selected.sort());
  }

  // This array will hold the selected values of checkboxes
  selectedSubmenus: number[] = [];

  //selectedSubmenus: any[] = [];

  ngOnInit(): void {
    this.getMenu();
  }

  getUserData(): void {
    this.menuService.getCatereMenu({ userid: localStorage.getItem('id') }).subscribe({
      next: (response) => {
        console.log(response);
        this.selected = response.map((e) => e.submenu_id);
        for (let index = 0; index < response.length; index++) {
          setTimeout(() => {
            let inputField = document.querySelector('.field-' + response[index]?.submenu_id);
            console.log(`Saniya: `, inputField + '.field-' + response[index]?.submenu_id);
            // Set the value of the input field
            inputField['value'] = response[index]?.price;
          }, 500);
        }
      },
      error: (error) => {
        // Handle login error
        console.error('fetch caterer data failed', error);
      }
    });
  }

  // Method to handle login form submission
  getMenu(): void {
    this.menuService.getMenu().subscribe({
      next: (response) => {
        console.log(`data: `, response);
        // Handle successful login
        console.log('Login successful', response);
        const groupedMenuData = response.reduce((acc, item) => {
          // Find if the menu_ID already exists in the accumulator array
          let menuGroup = acc.find((group) => group.menu_ID === item.menu_ID);

          if (!menuGroup) {
            // If the menu_ID doesn't exist, create a new group and add it to the accumulator
            menuGroup = {
              menu_ID: item.menu_ID,
              menu_category: item.menu_category,
              menu_description: item.menu_description,
              submenus: []
            };
            acc.push(menuGroup);
          }

          // Push the submenu into the corresponding menu's submenus array
          menuGroup.submenus.push({
            submenu_ID: item.submenu_ID,
            submenu_name: item.submenu_name,
            submenu_description: item.submenu_description,
            submenu_image_path: item.submenu_image_path
          });

          return acc;
        }, []);

        this.menuData = groupedMenuData;
      },
      error: (error) => {
        // Handle login error
        console.error('Login failed', error);
      }
    });
  }

  getSubmenuName(submenuId: number): string {
    let submenuName = '';
    // Iterate over all menus and their submenus to find the corresponding submenu name
    this.menuData.forEach((menu) => {
      menu.submenu.forEach((submenu) => {
        if (submenu.submenu_ID === submenuId) {
          submenuName = submenu.submenu_name;
        }
      });
    });
    return submenuName;
  }

  getSelectedItems() {
    console.log('Selected submenu IDs:', this.menuData);
    const array = [];
    for (let index = 0; index < this.selected.length; index++) {
      const element = this.selected[index];
      let inputValue = document.querySelector('.field-' + element)['value'];
      array.push({
        submenu_id: element,
        price: Number(inputValue),
        userid: localStorage.getItem('id')
      });
    }
    this.menuService.saveCatererMenu(array).subscribe({
      next: (response) => {
        console.log(response);
        this.toastr.success('Entry Updated.', 'Success!');
      },
      error: (error) => {
        // Handle login error
        console.error('save data failed!!', error);
      }
    });
    console.log(array);
  }

  show(id) {
    return this.selected.includes(id);
  }

  logOut() {
    localStorage.removeItem('role');
    localStorage.removeItem('token');
    localStorage.removeItem('id');
    localStorage.removeItem('address');
    localStorage.removeItem('dateSelected');
    this.router.navigate(['/homepage']);
  }

  addMenu() {
    this.router.navigate(['/items']);
  }
}
