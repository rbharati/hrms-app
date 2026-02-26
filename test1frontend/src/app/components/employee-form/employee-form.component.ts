import { Component, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApibackendService } from '../../services/apibackend.service';
import { Employee } from '../../models/hrms.models';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './employee-form.component.html',
  styleUrl: './employee-form.component.scss'
})
export class EmployeeFormComponent {
  @Output() onEmployeeAdded = new EventEmitter<void>();

  employeeForm!: FormGroup;
  isSubmitting: boolean = false;

  constructor(private fb: FormBuilder, private apiService: ApibackendService) {}

  ngOnInit(): void {
    this.employeeForm = this.fb.group({
      employeeId: ['', [Validators.required, Validators.pattern('^[0-9]*$')]],
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      department: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.employeeForm.valid) {
      this.isSubmitting = true;
      
      const employeeData: Employee = {
        EmployeeID: this.employeeForm.value.employeeId,
        FullName: this.employeeForm.value.fullName,
        EmailAddress: this.employeeForm.value.email,
        Department: this.employeeForm.value.department
      };

      this.apiService.addEmployee(employeeData).subscribe({
        next: (response) => {
          console.log('Employee added successfully:', response);
          this.isSubmitting = false;
          this.employeeForm.reset();
          this.onEmployeeAdded.emit();
        },
        error: (error) => {
          console.error('Error adding employee:', error);
          this.isSubmitting = false;
          alert('Failed to add employee. Please try again.');
        }
      });
    }
  }
}
