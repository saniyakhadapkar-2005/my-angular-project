import { Component, AfterViewInit, Input, EventEmitter, Output, OnDestroy } from '@angular/core';
import * as $ from 'jquery';
import 'jquery-ui/ui/widgets/datepicker';
import { MenuService } from '../../theme/shared/service/menu.service';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { ViewChild, ElementRef } from '@angular/core';
@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.scss'],
  imports: [CommonModule]
})
export class CalendarComponent implements AfterViewInit, OnDestroy {
  @ViewChild('datepickerInput') datepickerInput!: ElementRef;
  upcomingBookings = [];
  unavailableDates: string[] = []; // Format: ['2025-04-20', '2025-04-21', ...]
  @Input() catererId = null;
  @Input() userId = null;
  @Output() selected = new EventEmitter();

  constructor(
    private menuService: MenuService,
    private toastr: ToastrService
  ) {}

  formatToMySQLDateTime(date: Date): string {
    const pad = (n: number) => n.toString().padStart(2, '0');

    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  ngOnDestroy(): void {
    //
  }

  ngAfterViewInit(): void {
    this.fetchUnavailableDates().then(() => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      const maxDate = new Date();
      maxDate.setDate(tomorrow.getDate() + 29); // 30 days total from tomorrow

      ($('#datepicker') as any).datepicker({
        minDate: tomorrow,
        maxDate: maxDate,
        dateFormat: 'dd-mm-yy',
        beforeShowDay: (date: Date) => {
          const formatted = this.formatDate(date);
          const isUnavailable = this.unavailableDates.includes(formatted);
          return [!isUnavailable];
        },
        onSelect: (dateText: string) => {
          const [day, month, year] = dateText.split('-').map(Number);
          const fullYear = year < 100 ? 2000 + year : year;

          // This creates a local date (no UTC conversion)
          const selectedDate = new Date(fullYear, month - 1, day, 0, 0, 0);

          const mysqlDatetime = this.formatToMySQLDateTime(selectedDate);

          console.log('Correct MySQL DATETIME:', mysqlDatetime);
          console.log('Selected date:', dateText);
          console.log('Timestamp:', mysqlDatetime); // Use this timestamp as needed
          if (localStorage.getItem('role') === 'USER') {
            this.selected.emit({
              timestamp: mysqlDatetime,
              catererId: this.catererId,
              userId: this.userId
            });
          } else {
            this.unavailableDates = this.upcomingBookings.map((b) => {
              const d = new Date(b.confirmed_at);
              const pad = (n: number) => n.toString().padStart(2, '0');
              return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
            });
            const mysqlDateOnly = mysqlDatetime.slice(0, 10);
            console.log(`a: `, this.unavailableDates);
            console.log(`a: `, typeof mysqlDateOnly);

            this.menuService
              .timpstampAdd({
                timestamp: mysqlDatetime,
                catererId: this.catererId,
                userId: this.userId
              })
              .subscribe({
                next: (response) => {
                  this.upcomingBookings = response?.upcomingBookings;
                  this.unavailableDates = this.upcomingBookings.map((b) => {
                    const d = new Date(b.confirmed_at);
                    const pad = (n: number) => n.toString().padStart(2, '0');
                    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
                  });
                  console.log(`timpstampAdd`, response);
                  this.clearDate();
                  this.toastr.success('No date availability records have been added.');
                },
                error: (error) => {
                  // Handle login error
                  console.error('fetch caterer data failed', error);
                }
              });
          }
        }
      });
    });
  }

  private formatDate(date: Date): string {
    const yyyy = date.getFullYear();
    const mm = ('0' + (date.getMonth() + 1)).slice(-2);
    const dd = ('0' + date.getDate()).slice(-2);
    return `${yyyy}-${mm}-${dd}`;
  }

  private async fetchUnavailableDates(): Promise<void> {
    // Simulate API call to get caterer's unavailable dates
    // Replace this with actual HTTP call in real implementation
    //if (localStorage.getItem('role') === 'CATERER') {
    await this.getDataCaterer();
    //}
  }

  get iscaterer() {
    return localStorage.getItem('role') === 'CATERER';
  }

  getDataCaterer() {
    return this.menuService
      .timpstampAdd({
        timestamp: null,
        catererId: this.catererId,
        userId: localStorage.getItem('role') === 'USER' ? null : this.userId
      })
      .subscribe({
        next: (response) => {
          this.upcomingBookings = response?.upcomingBookings;
          this.unavailableDates = this.upcomingBookings.map((b) => {
            const d = new Date(b.confirmed_at);
            const pad = (n: number) => n.toString().padStart(2, '0');
            return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
          });
          console.log(`timpstampAdd`, response);
        },
        error: (error) => {
          // Handle login error
          console.error('fetch caterer data failed', error);
        }
      });
  }

  clearDate() {
    // Optionally also clear it in jQuery UI's state
    ($('#datepicker') as any).datepicker('setDate', null);
  }
}
