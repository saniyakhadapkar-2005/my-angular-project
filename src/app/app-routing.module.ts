import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AdminComponent } from './theme/layout/admin/admin.component';
import { GuestComponent } from './theme/layout/guest/guest.component';
import { LoadingInterceptor } from './theme/shared/service/loading.interceptor';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { CalendarComponent } from './demo/calendar/calendar.component';
const routes: Routes = [
  {
    path: '',
    component: AdminComponent,
    children: [
      {
        path: '',
        redirectTo: 'homepage',
        pathMatch: 'full'
      },
      // {
      //   path: 'dashboard',
      //   loadComponent: () => import('./demo/dashboard/dashboard.component').then((c) => c.DashboardComponent)
      // },
      {
        path: 'bill',
        loadComponent: () => import('./demo/bill/bill.component')
      },
      {
        path: 'calendar',
        component: CalendarComponent
      },
      {
        path: 'items',
        loadComponent: () => import('./demo/items/items.component')
      },
      {
        path: 'details',
        loadComponent: () => import('./demo/details/details.component')
      },
      {
        path: 'caterers-menu',
        loadComponent: () => import('./demo/caterers-menu/caterers-menu.component')
      },
      {
        path: 'caterers-select',
        loadComponent: () => import('./demo/caterers-select/caterers-select.component')
      },
      {
        path: 'homepage',
        loadComponent: () => import('./demo/homepage/homepage.component')
      },
      {
        path: 'basic',
        loadChildren: () => import('./demo/ui-elements/ui-basic/ui-basic.module').then((m) => m.UiBasicModule)
      },
      {
        path: 'forms',
        loadChildren: () => import('./demo/pages/form-elements/form-elements.module').then((m) => m.FormElementsModule)
      },
      {
        path: 'tables',
        loadChildren: () => import('./demo/pages/tables/tables.module').then((m) => m.TablesModule)
      },
      {
        path: 'apexchart',
        loadComponent: () => import('./demo/pages/core-chart/apex-chart/apex-chart.component')
      },
      {
        path: 'sample-page',
        loadComponent: () => import('./demo/extra/sample-page/sample-page.component')
      }
    ]
  },
  {
    path: '',
    component: GuestComponent,
    children: [
      {
        path: 'auth',
        loadChildren: () => import('./demo/pages/authentication/authentication.module').then((m) => m.AuthenticationModule)
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: LoadingInterceptor,
      multi: true
    }
  ]
})
export class AppRoutingModule {}
