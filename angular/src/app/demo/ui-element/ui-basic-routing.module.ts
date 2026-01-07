import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EmployeeListComponent } from './employee-list/employee-list.component';
import { UserManagementComponent } from './user-management/user-management.component';
import { RoleGuard } from 'src/app/role.guard';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'registration',
        loadComponent: () => import('./badge/badge.component').then(m => m.BadgeComponent)
      },
      {
        path:'student/registration/:registration_no',
        loadComponent:() =>import('./badge/badge.component').then(m => m.BadgeComponent)
      },
      {
        path: 'Inquiry',
        loadComponent: () => import('./button/button.component').then(m =>m.ButtonComponent)
      },
      {
        path:'enquiry_details/:enquiry_id',
        loadComponent:() =>import('./follow-up/follow-up.component').then(m =>m.FollowUpComponent)

      },
      {
        path:'addbranch',
        loadComponent: () =>import('./branches/branches.component').then(m =>m.BranchesComponent)
      },
      {
        path:'branchlist',
        loadComponent: () =>import('./branch-list/branch-list.component').then(m =>m.BranchListComponent)

      },
      {
          path:'password',
          loadComponent: () =>import('./change-password/change-password.component').then(m =>m.ChangePasswordComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./user-management/user-management.component').then(m =>m.UserManagementComponent)
      },
      {
        path: 'profile', 
        loadComponent: () => import('./profile/profile.component').then(m => m.ProfileComponent),
  
      },
      {
        path:'manage_users',
        loadComponent: () =>import('./manage-users/manage-users.component').then(m =>m.ManageUsersComponent)
      },
      {
        path: 'inquiry',
        loadComponent: () => import('./breadcrumb/breadcrumb.component')
      },
      {
        path:'student-inquiry/:id',
        loadComponent: () => import('./breadcrumb/breadcrumb.component')
      },
      {
        path: 'student-detail/:id',
        loadComponent: () => import('./student-dialog/student-dialog.component').then(m => m.StudentDialogComponent)
      },
    
      {
        path: 'student/registration',
        loadComponent: () => import('./collapse/collapse.component')
      },
      {
        path:'student-regi/:registration_no',
        loadComponent: () =>import('./student-regi-view/student-regi-view.component').then(m => m.StudentRegiViewComponent)
      },
      {
        path:'employees',
        loadComponent: () =>import('./employee-list/employee-list.component').then(m =>m.EmployeeListComponent)
      },
      {
        path:'employee/registration',
        loadComponent: () =>import('./employee-form/employee-form.component').then(m =>m.EmployeeFormComponent)
      },
      {
        path:'employee/registration/:id',
        loadComponent: () =>import('./employee-form/employee-form.component').then(m =>m.EmployeeFormComponent)
      },
      {
        path:'viewemployee/:id',
        loadComponent: () =>import('./employee-detail/employee-detail.component').then(m =>m.EmployeeDetailComponent)
      },
      {
        path: 'newExpenses',
        loadComponent: () => import('./tabs-pills/tabs-pills.component')
      },
      {
        path: 'viewExpenses/:expense_id',
        loadComponent: () => import('./view-expenses/view-expenses.component').then(m => m.ViewExpensesComponent)
      },
      {
        path: 'newExpenses/:expense_id',
        loadComponent: () => import('./tabs-pills/tabs-pills.component')
      },
      {
        path: 'expensesList',
        loadComponent: () => import('./typography/typography.component')
      },
      {
        path: 'batch',
        loadComponent: () => import('./add-batches/add-batches.component').then(m => m.AddBatchesComponent)
      },
      {
        path: 'batch/:batch_id',
        loadComponent: () => import('./add-batches/add-batches.component').then(m => m.AddBatchesComponent)
      },
      {
        path: 'close-batch/:batch_id',
        loadComponent: () => import('./close-batch/close-batch.component').then(m => m.CloseBatchComponent)
      },
      {
        path: 'placements/:placement_id',
        loadComponent: () => import('./placement-list/placement-list.component').then(m => m.PlacementListComponent)
      },
      {
        path: 'calender/events',
        loadComponent: () => import('./calender/calender.component').then(m => m.CalenderComponent)
      },
      {
        path: 'categoriesList',
        loadComponent: () => import('./categories-list/categories-list.component').then(m => m.CategoriesListComponent)
      },
      {
        path: 'newCategory',
        loadComponent: () => import('./add-categories/add-categories.component').then(m => m.AddCategoriesComponent)
      },
      {
        path: 'newCategory/:id',
        loadComponent: () => import('./add-categories/add-categories.component').then(m => m.AddCategoriesComponent)
      },
      {
        path: 'feesList',
        loadComponent: () => import('./fee-list/fee-list.component').then(m => m.FeeListComponent)
      },
      {
        path: 'addFees',
        loadComponent: () => import('./add-fees/add-fees.component').then(m => m.AddFeesComponent)
      },
      {
        path: 'addFees/:id',
        loadComponent: () => import('./add-fees/add-fees.component').then(m => m.AddFeesComponent)
      },
      {
        path: 'view1Fees/:fee_id',
        loadComponent: () => import('./view1-fees/view1-fees.component').then(m => m.View1FeesComponent)
      },
      {
        path: 'paymentList',
        loadComponent: () => import('./payment-list/payment-list.component').then(m => m.PaymentListComponent)
      },
      {
        path: 'newPayment',
        loadComponent: () => import('./add-payment/add-payment.component').then(m => m.AddPaymentComponent)
      },
      {
        path: 'newPayment/:id',
        loadComponent: () => import('./add-payment/add-payment.component').then(m => m.AddPaymentComponent)
      },
      {
        path: 'courses',
        loadComponent: () => import('./courses/courses.component').then(m => m.CoursesComponent)
      },
      {
        path: 'addcourses',
        loadComponent: () => import('./add-courses/add-courses.component').then(m => m.AddCoursesComponent)
      },
      {
        path: 'addcourses/:course_id',
        loadComponent: () => import('./add-courses/add-courses.component').then(m => m.AddCoursesComponent)
      },
      {
        path: 'attendance',
        loadComponent: () => import('./mark-attendance/mark-attendance.component').then(m => m.MarkAttendanceComponent)
      },
      {
        path: 'attendance-list',
        loadComponent: () => import('./admin-attendance/admin-attendance.component').then(m => m.AdminAttendanceComponent)
      },
      {
        path: 'batches',
        loadComponent: () => import('./batches/batches.component').then(m => m.BatchesComponent)
      },
      {
        path: 'batchestudents',
        loadComponent: () => import('./student-batches/student-batches.component').then(m => m.StudentBatchesComponent)
      },
      {
        path: 'completedbatches',
        loadComponent: () => import('./batchcompleted/batchcompleted.component').then(m => m.BatchcompletedComponent)
      },
      {
        path: 'bookList',
        loadComponent: () => import('./book/book.component').then(m => m.BookComponent)
      },
      {
        path: 'BookIssue',
        loadComponent: () => import('./book-issued/book-issued.component').then(m => m.BookIssuedComponent)
      },
      {
        path: 'give',
        loadComponent: () => import('./givebook/givebook.component').then(m => m.GivebookComponent)
      },
      {
        path: 'placements',
        loadComponent: () => import('./placement-list/placement-list.component').then(m => m.PlacementListComponent)
      },
      {
        path: 'addplacement',
        loadComponent: () => import('./add-placement/add-placement.component').then(m => m.AddPlacementComponent)
      },
      {
        path: 'give/:book_id',
        loadComponent: () => import('./givebook/givebook.component').then(m => m.GivebookComponent)
      },
      {
        path: 'viewplacement/:placement_id',
        loadComponent: () => import('./view-placement/view-placement.component').then(m => m.ViewPlacementComponent)
      },
      {
        path: 'addBook',
        loadComponent: () => import('./addbook/addbook.component').then(m => m.AddbookComponent)
      },
      {
        path: 'edit-book/:book_id',
        loadComponent: () => import('./addbook/addbook.component').then(m => m.AddbookComponent)
      },
      {
        path: 'event',
        loadComponent: () => import('./event/event.component').then(m => m.EventComponent)
      },
      {
        path: 'eventlist',
        loadComponent: () => import('./event-list/event-list.component').then(m => m.EventListComponent)
      },
      {
        path: 'email-alert',
        loadComponent: () => import('./email-alert/email-alert.component').then(m => m.EmailAlertComponent)
      },
      {
        path: 'attendance/:batch_id',
        loadComponent: () => import('./mark-attendance/mark-attendance.component').then(m => m.MarkAttendanceComponent)
      },
      
      {
        path: '**',
        redirectTo: '/'
      }
    ]
  }
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UiBasicRoutingModule {}
