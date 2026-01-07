import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminComponent } from './theme/layout/admin/admin.component';
import { GuestComponent } from './theme/layout/guest/guest.component';
import { AuthGuard } from './guards/auth.guard';
import { RoleGuard } from './role.guard';
import { AccessDeniedComponent } from './access-denied/access-denied.component';

const routes: Routes = [
  {
    path: '',
    component: AdminComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        redirectTo: 'auth/signin',  
        pathMatch: 'full'
      },
      {
        path: 'analytics',
        loadComponent: () => import('./demo/dashboard/dash-analytics.component'),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor'] }
      },
      {
        path:'branch-admin',
        loadComponent:() =>import('./demo/dashboard/branch-admin/branch-admin.component').then(m=>m.BranchAdminComponent),
        canActivate: [RoleGuard],
        data: { roles:['Admin','Doctor'] }
      },
      {
        path:'counsellor',
        loadComponent:() =>import('./demo/dashboard/counseller-dashboard/counseller-dashboard.component').then(m=>m.CounsellerDashboardComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor'] }
      },
      {
        path: 'teacher',
        loadComponent: () => import('./demo/dashboard/dash-teacher/dash-teacher.component').then(m => m.DashTeacherComponent),
        canActivate: [RoleGuard],
        data: { roles: ['teacher','Branch Admin','Counsellor'] }  
      },
      {
        path: 'student/registration/:registration_no',
        loadComponent: () => import('./demo/ui-element/badge/badge.component').then(m => m.BadgeComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor'] }
      },
      {
        path: 'users',
        loadComponent: () => import('./demo/ui-element/user-management/user-management.component').then(m => m.UserManagementComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor']  }
      },
      {
        path: 'manage_users',
        loadComponent: () => import('./demo/ui-element/manage-users/manage-users.component').then(m => m.ManageUsersComponent),
        canActivate: [RoleGuard],
        data: { roles:['Admin','Doctor']  }
      },
      {
        path: 'Inquiry',
        loadComponent: () => import('./demo/ui-element/button/button.component').then(m =>m.ButtonComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor']  }
      },
      {
        path: 'enquiry_details/:enquiry_id',
        loadComponent: () => import('./demo/ui-element/follow-up/follow-up.component').then(m =>m.FollowUpComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor']  }
      },
      {
        path: 'inquiry',
        loadComponent: () => import('./demo/ui-element/breadcrumb/breadcrumb.component'),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor']  }
      },
      {
        path: 'addbranch',
        loadComponent: () => import('./demo/ui-element/branches/branches.component').then(m=>m.BranchesComponent),
        canActivate: [RoleGuard],
        data: { roles:['Admin','Doctor']  }
      },
      {
        path: 'branchlist',
        loadComponent: () => import('./demo/ui-element/branch-list/branch-list.component').then(m=>m.BranchListComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor']  }
      },
      {
        path: 'profile', 
        loadComponent: () => import('./demo/ui-element/profile/profile.component').then(m=>m.ProfileComponent),
        canActivate: [RoleGuard],
        data: { roles:['Admin','Doctor'] } 
      },
      {
        path:'password',
        loadComponent: () =>import('./demo/ui-element/change-password/change-password.component').then(m=>m.ChangePasswordComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor'] }
      },
      {
        path: 'student-detail/:id',
        loadComponent: () => import('./demo/ui-element/student-dialog/student-dialog.component').then(m => m.StudentDialogComponent),
        canActivate: [RoleGuard],
        data: { roles:['Admin','Doctor']  }
      },
      {
        path: 'registration',
        loadComponent: () => import('./demo/ui-element/badge/badge.component').then(m => m.BadgeComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor']  }
      },
      {
        path: 'student/registration',
        loadComponent: () => import('./demo/ui-element/collapse/collapse.component'),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor']  }
      },
      {
        path:'student-regi/:registration_no',
        loadComponent: () =>import('./demo/ui-element/student-regi-view/student-regi-view.component').then(m => m.StudentRegiViewComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor'] }
      },
      {
        path: 'student-inquiry/:id',
        loadComponent: () => import('./demo/ui-element/breadcrumb/breadcrumb.component'),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor'] }
    },
    
      {
        path: 'employee/registration',
        loadComponent: () => import('./demo/ui-element/employee-form/employee-form.component').then(m => m.EmployeeFormComponent),
        canActivate: [RoleGuard],
        data: { roles:['Admin','Doctor']  }
      },
      {
        path:'employee/registration',
        loadComponent: () =>import('./demo/ui-element/employee-form/employee-form.component').then(m =>m.EmployeeFormComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor']  }
      },
      {
        path:'employee/registration/:id',
        loadComponent: () =>import('./demo/ui-element/employee-form/employee-form.component').then(m =>m.EmployeeFormComponent),
        canActivate: [RoleGuard],
        data: { roles:['Admin','Doctor'] }
      },
      {
        path: 'newExpenses',
        loadComponent: () => import('./demo/ui-element/tabs-pills/tabs-pills.component'),
        canActivate: [RoleGuard],
        data: { roles:['Admin','Doctor']  }

      },
      {
        path: 'viewExpenses/:expense_id',
        loadComponent: () => import('./demo/ui-element/view-expenses/view-expenses.component').then(m => m.ViewExpensesComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor']  }
      },
      {
        path: 'newExpenses/:expense_id',
        loadComponent: () => import('./demo/ui-element/tabs-pills/tabs-pills.component'),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'expensesList',
        loadComponent: () => import('./demo/ui-element/typography/typography.component'),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor']  }
      },
      {
        path: 'batch',
        loadComponent: () => import('./demo/ui-element/add-batches/add-batches.component').then(m => m.AddBatchesComponent),
        canActivate: [RoleGuard],
        data: { roles:['Admin','Doctor'] }
      },
      {
        path: 'batch/:batch_id',
        loadComponent: () => import('./demo/ui-element/add-batches/add-batches.component').then(m => m.AddBatchesComponent),

        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor']  }
      },
      {
        path: 'close-batch/:batch_id',
        loadComponent: () => import('./demo/ui-element/close-batch/close-batch.component').then(m => m.CloseBatchComponent),
        canActivate: [RoleGuard],
        data: { roles:['Admin','Doctor'] }
      },
      {
        path: 'placements/:placement_id',
        loadComponent: () => import('./demo/ui-element/placement-list/placement-list.component').then(m => m.PlacementListComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor']  }
      },
      {
        path: 'calender/events',
        loadComponent: () => import('./demo/ui-element/calender/calender.component').then(m => m.CalenderComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor']  }
      },
      {
        path: 'categoriesList',
        loadComponent: () => import('./demo/ui-element/categories-list/categories-list.component').then(m => m.CategoriesListComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor']  }
      },
      {
        path: 'newCategory',
        loadComponent: () => import('./demo/ui-element/add-categories/add-categories.component').then(m => m.AddCategoriesComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor']  }
      },
      {
        path: 'newCategory/:id',
        loadComponent: () => import('./demo/ui-element/add-categories/add-categories.component').then(m => m.AddCategoriesComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor']  }
      },
      {
        path: 'feesList',
        loadComponent: () => import('./demo/ui-element/fee-list/fee-list.component').then(m => m.FeeListComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Admin','Doctor'] }
      },
     {
        path: 'addFees',
        loadComponent: () => import('./demo/ui-element/add-fees/add-fees.component').then(m => m.AddFeesComponent),
        canActivate: [RoleGuard],
        data: { roles:['Admin','Doctor']  }
      },
      {
        path: 'addFees/:id',
        loadComponent: () => import('./demo/ui-element/add-fees/add-fees.component').then(m => m.AddFeesComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'view1Fees/:fee_id',
        loadComponent: () => import('./demo/ui-element/view1-fees/view1-fees.component').then(m => m.View1FeesComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'paymentList',
        loadComponent: () => import('./demo/ui-element/payment-list/payment-list.component').then(m => m.PaymentListComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'newPayment',
        loadComponent: () => import('./demo/ui-element/add-payment/add-payment.component').then(m => m.AddPaymentComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'newPayment/:id',
        loadComponent: () => import('./demo/ui-element/add-payment/add-payment.component').then(m => m.AddPaymentComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'courses',
        loadComponent: () => import('./demo/ui-element/courses/courses.component').then(m => m.CoursesComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','teacher','Counsellor'] }
      },
      {
        path: 'addcourses',
        loadComponent: () => import('./demo/ui-element/add-courses/add-courses.component').then(m => m.AddCoursesComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'addcourses/:course_id',
        loadComponent: () => import('./demo/ui-element/add-courses/add-courses.component').then(m => m.AddCoursesComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'attendance',
        loadComponent: () => import('./demo/ui-element/mark-attendance/mark-attendance.component').then(m => m.MarkAttendanceComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','teacher','Counsellor']}
      },
      {
        path: 'attendance-list',
        loadComponent: () => import('./demo/ui-element/admin-attendance/admin-attendance.component').then(m => m.AdminAttendanceComponent),
        canActivate: [RoleGuard],
        data: { roles:['Super Admin', 'Branch Admin','teacher','Counsellor']}
      },
      {
        path: 'batches',
        loadComponent: () => import('./demo/ui-element/batches/batches.component').then(m => m.BatchesComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','teacher','Counsellor']}
      },
      {
        path: 'batchestudents',
        loadComponent: () => import('./demo/ui-element/student-batches/student-batches.component').then(m => m.StudentBatchesComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','teacher','Counsellor'] }
      },
      {
        path: 'completedbatches',
        loadComponent: () => import('./demo/ui-element/batchcompleted/batchcompleted.component').then(m => m.BatchcompletedComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'bookList',
        loadComponent: () => import('./demo/ui-element/book/book.component').then(m => m.BookComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'BookIssue',
        loadComponent: () => import('./demo/ui-element/book-issued/book-issued.component').then(m => m.BookIssuedComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'give',
        loadComponent: () => import('./demo/ui-element/givebook/givebook.component').then(m => m.GivebookComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'placements',
        loadComponent: () => import('./demo/ui-element/placement-list/placement-list.component').then(m => m.PlacementListComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'addplacement',
        loadComponent: () => import('./demo/ui-element/add-placement/add-placement.component').then(m => m.AddPlacementComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'give/:book_id',
        loadComponent: () => import('./demo/ui-element/givebook/givebook.component').then(m => m.GivebookComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'viewplacement/:placement_id',
        loadComponent: () => import('./demo/ui-element/view-placement/view-placement.component').then(m => m.ViewPlacementComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'addBook',
        loadComponent: () => import('./demo/ui-element/addbook/addbook.component').then(m => m.AddbookComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'edit-book/:book_id',
        loadComponent: () => import('./demo/ui-element/addbook/addbook.component').then(m => m.AddbookComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'event',
        loadComponent: () => import('./demo/ui-element/event/event.component').then(m => m.EventComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','teacher','Counsellor'] }
      },
      {
        path: 'eventlist',
        loadComponent: () => import('./demo/ui-element/event-list/event-list.component').then(m => m.EventListComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','teacher','Counsellor'] }
      },
      {
        path: 'email-alert',
        loadComponent: () => import('./demo/ui-element/email-alert/email-alert.component').then(m => m.EmailAlertComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','Counsellor'] }
      },
      {
        path: 'attendance/:batch_id',
        loadComponent: () => import('./demo/ui-element/mark-attendance/mark-attendance.component').then(m => m.MarkAttendanceComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','teacher','Counsellor']}
      },
      {
        path:'viewemployee/:id',
        loadComponent: () =>import('./demo/ui-element/employee-detail/employee-detail.component').then(m =>m.EmployeeDetailComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','teacher','Counsellor']}
      },
      {
        path:'employees',
        loadComponent: () =>import('./demo/ui-element/employee-list/employee-list.component').then(m =>m.EmployeeListComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','teacher','Counsellor']}
      },
      {
        path:'employee/registration',
        loadComponent: () =>import('./demo/ui-element/employee-form/employee-form.component').then(m =>m.EmployeeFormComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','teacher','Counsellor']}
      },
      {
        path:'employee/registration/:id',
        loadComponent: () =>import('./demo/ui-element/employee-form/employee-form.component').then(m =>m.EmployeeFormComponent),
        canActivate: [RoleGuard],
        data: { roles: ['Super Admin', 'Branch Admin','teacher','Counsellor']}
      },

    ]
  },
  {
    path: '',
    component: GuestComponent,
    children: [
      {
        path: 'auth/signup',
        loadComponent: () => import('./demo/authentication/sign-up/sign-up.component'),
      },
      {
        path: 'auth/signin',
        loadComponent: () => import('./demo/authentication/sign-in/sign-in.component'),
      }
    ]
  },
  {
    path: 'access-denied',
    component: AccessDeniedComponent
  },
  {
    path: '**',
    redirectTo: 'auth/signin'
  }
  // {
  //   path:'**',
  //   redirectTo:'analytics'
  // }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
