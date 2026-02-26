import { Routes } from '@angular/router';
import { EmployeesComponent } from './pages/employees/employees.component';
import { AttendanceComponent } from './pages/attandance/attandance.component';

export const routes: Routes = [
    {path:"employees",component:EmployeesComponent},
    {path:"attendance",component:AttendanceComponent},
    {path:"",redirectTo:"/employees",pathMatch:"full"}
];
