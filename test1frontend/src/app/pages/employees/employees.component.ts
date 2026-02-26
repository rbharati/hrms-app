import { Component, inject, OnInit } from '@angular/core';
import { ApibackendService } from '../../services/apibackend.service';
import { CommonModule } from '@angular/common';
import { EmployeeFormComponent } from '../../components/employee-form/employee-form.component';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [CommonModule,EmployeeFormComponent],
  templateUrl: './employees.component.html',
  styleUrl: './employees.component.scss'
})
export class EmployeesComponent implements OnInit {
  private apiservice= inject(ApibackendService)
employees = this.apiservice.employees;
  isLoading = this.apiservice.loading;
  ngOnInit(): void {
    this.loademployess()
  }

  loademployess(){
    this.apiservice.getAllEmployees().subscribe({
    error: (err) => console.error('Error fetching employees:', err)    })
  }

  deleteEmployee(empid:string){
    if (confirm(`Are you sure you want to delete Employee ID: ${empid}?`)) {
      this.apiservice.deleteEmployee(empid).subscribe({
        next: () => {
          this.loademployess();
        },
        error: (err) => alert('Error deleting employee: ' + err.error.detail)
      });
    }
  }

  onEmployeeAdded() {
    this.loademployess();
    const formElement = document.getElementById('addEmployeeForm');
    if (formElement) {
      const bsCollapse = new (window as any).bootstrap.Collapse(formElement);
      bsCollapse.hide();
    }
  }
}
