import { Component, OnInit, AfterViewInit } from '@angular/core';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { MenuService } from '../../theme/shared/service/menu.service'; // Updated import\
import { HttpClientModule } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { RouterModule, Router } from '@angular/router';
import { CalendarComponent } from '../calendar/calendar.component';
import { ChangeDetectorRef } from '@angular/core';
@Component({
  selector: 'app-caterers-select',
  standalone: true,
  imports: [RouterModule, SharedModule, HttpClientModule, CalendarComponent],
  templateUrl: './caterers-select.component.html',
  styleUrls: ['./caterers-select.component.scss'],
  providers: [MenuService]
})
export default class CaterersMenuComponent implements OnInit, AfterViewInit {
  imageServer = 'http://localhost:3000/api/employees/';
  selected = [];
  messages = [];
  menuData;
  getMenuOp;
  catererId;
  userId;
  bootstrap: any;
  constructor(
    private menuService: MenuService,
    private cd: ChangeDetectorRef,
    private toastr: ToastrService,
    private router: Router
  ) {
    if (localStorage.getItem('role') === 'USER') {
      this.userId = parseInt(localStorage.getItem('id'));
    }
  }

  // check if the item are selected
  checked(item) {
    if (this.selected.indexOf(item) != -1) {
      return true;
    }
    return false;
  }

  ngAfterViewInit(): void {}

  // when checkbox change, add/remove the item from the array
  onChange(event, item) {
    if (this.selected.length === 1 && !event?.target['checked']) {
      localStorage.removeItem('dateSelected');
    }
    console.log(this.selected.length);
    if (this.selected.length === 0) {
      this.catererId = null;
      this.cd.markForCheck();
      this.catererId = item?.userid;
      this.openModal();
      console.log(`test11: `, item?.userid, this.userId);
      localStorage.setItem('caterer', item?.name);
    }
    const checked = event?.target['checked'];
    if (this.selected[0]?.userid && this.selected[0]?.userid !== item.userid) {
      this.toastr.error(
        'You cannot change the caterer while items from the current one are selected. Please deselect those items first before choosing a different caterer.',
        'Error!'
      );
      event['target']['checked'] = false;
      return;
    }
    console.log(`test: `, this.selected[0]?.userid, item.userid);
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
    this.menuService.getCatereMenu({ userid: 'ALL' }).subscribe({
      next: (response) => {
        console.log(response);
        // Step 1: Lookup for submenu_ID → full menu/submenu details
        const submenuLookup = {};
        this.getMenuOp.forEach((item) => {
          submenuLookup[item.submenu_ID] = item;
        });

        // Step 2: Group by userid → menu_ID
        const tempMap = {};

        response.forEach((entry) => {
          const submenu = submenuLookup[entry.submenu_id];
          if (!submenu) return;

          const merged = {
            ...entry,
            ...submenu
          };

          const { userid } = entry;
          const { menu_ID } = submenu;

          // Initialize user if not exist
          if (!tempMap[userid]) tempMap[userid] = {};

          // Initialize menu group if not exist
          if (!tempMap[userid][menu_ID]) tempMap[userid][menu_ID] = [];

          tempMap[userid][menu_ID].push(merged);
        });

        // Step 3: Convert the nested object structure into an array
        const resultArray = Object.entries(tempMap).map(([userid, menusObj]) => {
          const menus = Object.entries(menusObj).map(([menu_ID, items]) => ({
            menu_ID,
            items
          }));

          return {
            userid,
            menus
          };
        });

        // ✅ Output result
        console.log('Final result array:', resultArray);

        this.menuData = resultArray;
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
        this.getMenuOp = response;
        this.getUserData();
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
    this.toastr.success('Please review your order and proceed to checkout to confirm.', 'Success!');
    for (let index = 0; index < this.selected.length; index++) {
      const element = this.selected[index];
      let inputValue = document.querySelector('.field-' + element?.id)['value'];
      this.selected[index]['quantity'] = parseInt(inputValue);
    }
    localStorage.setItem('jsonItem', JSON.stringify(this.selected));
    this.router.navigate(['/bill']);
  }

  show(id) {
    return this.selected.some((e) => e.id === id);
  }

  logOut() {
    localStorage.removeItem('role');
    localStorage.removeItem('token');
    localStorage.removeItem('id');
    localStorage.removeItem('address');
    localStorage.removeItem('dateSelected');
    this.router.navigate(['/homepage']);
  }

  selectedDate(event) {
    console.log(`event: `, event);
    localStorage.setItem('dateSelected', JSON.stringify(event));
    this.closeModal();
  }

  openModal() {
    const modal = document.getElementById('exampleModal1');
    modal.classList.add('show');
    modal.style.display = 'block';
    document.body.classList.add('modal-open');
    // Create and append the backdrop
    const backdrop = document.createElement('div');
    backdrop.classList.add('modal-backdrop', 'fade', 'show');
    document.body.appendChild(backdrop);
  }

  // Function to close the modal
  closeModal() {
    const modal = document.getElementById('exampleModal1');
    modal.classList.remove('show');
    modal.style.display = 'none';
    document.body.classList.remove('modal-open');
    const backdrop = document.querySelector('.modal-backdrop');
    this.catererId = null;
    if (backdrop) {
      document.body.removeChild(backdrop);
    }
  }

  save1() {
    this.toastr.success(
      'You will receive your order status shortly after we confirm the payment. Thank you for your patience!',
      'Order Placed!'
    );

    this.closeModal();
  }

  get getDate() {
    return JSON.parse(localStorage.getItem('dateSelected'))?.timestamp;
  }
}
