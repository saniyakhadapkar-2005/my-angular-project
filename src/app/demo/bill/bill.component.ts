import { Component, OnInit, AfterViewInit } from '@angular/core';
import { SharedModule } from 'src/app/theme/shared/shared.module';
import { MenuService } from '../../theme/shared/service/menu.service'; // Updated import\
import { HttpClientModule } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import html2canvas from 'html2canvas';
import { RouterModule, Router } from '@angular/router';
@Component({
  selector: 'app-bill',
  standalone: true,
  imports: [SharedModule, HttpClientModule, RouterModule],
  templateUrl: './bill.component.html',
  styleUrls: ['./bill.component.scss'],
  providers: [MenuService]
})
export default class BillComponent implements OnInit, AfterViewInit {
  selected = [];
  messages = [];
  menuData;
  getMenuOp;
  totalAmount;
  extraCharge = 500;
  taxRate = 0.18;
  grandTotal;
  tax;
  constructor(
    private menuService: MenuService,
    private toastr: ToastrService,
    private router: Router
  ) {}

  ngAfterViewInit(): void {
    this.totalAmount = this.selected.reduce((total, item) => {
      return total + item.price * item.quantity;
    }, 0);
    const subtotal = this.totalAmount + this.extraCharge;
    this.tax = subtotal * this.taxRate;
    this.grandTotal = subtotal + this.tax;
    this.grandTotal = this.grandTotal.toFixed(2);
    this.tax = this.tax.toFixed(2);
  }
  ngOnInit(): void {
    this.selected = JSON.parse(localStorage.getItem('jsonItem'));
  }

  totalPerProduct(obj) {
    return obj?.price * obj?.quantity;
  }

  confirm() {
    this.openModal();
  }

  save() {
    this.toastr.success(
      'You will receive your order status shortly after we confirm the payment. Thank you for your patience!',
      'Order Placed!'
    );
    this.downloadAsImage();
    this.closeModal();
    this.router.navigate(['/homepage']);
  }

  printDiv() {
    const printable = document.getElementById('printable');
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write('<html><head><title>Print</title>');

    // Clone all styles
    const styles = document.querySelectorAll('style, link[rel="stylesheet"]');
    styles.forEach((style) => {
      printWindow.document.write(style.outerHTML);
    });

    printWindow.document.write('</head><body>');
    printWindow.document.write(printable.outerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();

    // Wait for the content to fully load, then print
    printWindow.onload = function () {
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    };
  }

  downloadAsImage() {
    const printableElement = document.getElementById('printable');
    html2canvas(printableElement).then((canvas) => {
      const link = document.createElement('a');
      link.download = 'ganesh-caterers.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    });
  }

  openModal() {
    const modal = document.getElementById('exampleModal');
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
    const modal = document.getElementById('exampleModal');
    modal.classList.remove('show');
    modal.style.display = 'none';
    document.body.classList.remove('modal-open');
    const backdrop = document.querySelector('.modal-backdrop');
    if (backdrop) {
      document.body.removeChild(backdrop);
    }
  }

  get caterer() {
    return localStorage.getItem('caterer');
  }

  get getDate() {
    return JSON.parse(localStorage.getItem('dateSelected'))?.timestamp;
  }

  get address() {
    return localStorage.getItem('address');
  }
}
