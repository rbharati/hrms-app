import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApibackendService } from '../../services/apibackend.service';
import { Attendance } from '../../models/hrms.models';

@Component({
  selector: 'app-attendance-row',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './attendance-row.component.html',
  styleUrl: './attendance-row.component.scss'
})
export class AttendanceRowComponent {
  @Input() employeeId!: string;
  @Input() employeeName!: string;
  @Input() date: string = new Date().toISOString().slice(0, 10);
  @Output() onAttendanceSaved = new EventEmitter<void>();
  
  status: string = 'Present';
  remarks: string = '';
  isSaving: boolean = false;

  private apiService = inject(ApibackendService);

  constructor() {
    console.log('AttendanceRowComponent initialized, date:', this.date);
  }

  markAttendance() {
    if (!this.employeeId || !this.date) {
      console.error('Employee ID and date are required');
      return;
    }

    this.isSaving = true;
    
    this.apiService.markAttendance(this.employeeId, this.date, this.status).subscribe({
      next: (response: Attendance) => {
        console.log('Attendance marked successfully:', response);
        this.isSaving = false;
        this.onAttendanceSaved.emit();
        this.status = 'Present';
        
      },
      error: (error: any) => {
        console.error('Error marking attendance:', error);
        this.isSaving = false;
        alert('Failed to mark attendance. Please try again.');
      }
    });
  }
}
