import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApibackendService } from '../../services/apibackend.service';
import { FormsModule } from '@angular/forms';
import { Attendance, Employee, MonthlyResponse } from '../../models/hrms.models';
import { AttendanceRowComponent } from '../../components/attendance-add/attendance-row.component';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule, AttendanceRowComponent],
  templateUrl: './attandance.component.html',
  styleUrls: ['./attandance.component.scss']
})
export class AttendanceComponent implements OnInit {
  private apiService = inject(ApibackendService);

  employees = signal<Employee[]>([]);
  attendanceRecords = signal<Attendance[]>([]);
  selectedMonth = signal<string>(new Date().toISOString().slice(0, 7));
  monthlyData = signal<MonthlyResponse | null>(null);
  selectedEmployee = signal<any>(null);
  showAttendanceForm = signal<boolean>(false);
  selectedDate = signal<string>(new Date().toISOString().slice(0, 10));

  attendanceMap = computed(() => {
    const map = new Map<string, string>();
    console.log(this.attendanceRecords())
    this.attendanceRecords().forEach(rec => {
      map.set(`${rec.EmployeeID}_${rec.AttendanceDate}`, rec.Status);
    });
    return map;
  });

  ngOnInit() {
    this.apiService.getAllEmployees().subscribe(data => this.employees.set(data));
    this.apiService.getMonthlyAttendance(this.selectedMonth().split('-')[1],this.selectedMonth().split('-')[0]).subscribe(data => {
      console.log('API Response:', data);
      this.attendanceRecords.set(data);
      this.transformToMonthlyResponse(data);
    });
  }

  transformToMonthlyResponse(attendanceData: any) {
    console.log('Transforming data:', attendanceData);
    
    let attendanceArray: Attendance[] = [];
    
    if (Array.isArray(attendanceData)) {
      attendanceArray = attendanceData;
    } else if (attendanceData && typeof attendanceData === 'object') {
      if (attendanceData.data && Array.isArray(attendanceData.data)) {
        attendanceArray = attendanceData.data;
      } else if (attendanceData.employees && Array.isArray(attendanceData.employees)) {
        this.monthlyData.set(attendanceData);
        return;
      }
    }
    
    const employeeMap = new Map<string, any>();
    
    attendanceArray.forEach(record => {
      if (!employeeMap.has(record.EmployeeID)) {
        const employee = this.employees().find(emp => emp.EmployeeID === record.EmployeeID);
        employeeMap.set(record.EmployeeID, {
          employee_id: record.EmployeeID,
          employee_name: employee?.FullName || 'Unknown',
          department: employee?.Department || 'Unknown',
          attendance_dates: []
        });
      }
      
      employeeMap.get(record.EmployeeID).attendance_dates.push({
        date: record.AttendanceDate,
        status: record.Status
      });
    });
    
    this.monthlyData.set({
      month: this.selectedMonth().split('-')[1],
      year: parseInt(this.selectedMonth().split('-')[0]),
      employees: Array.from(employeeMap.values())
    });
  }

  daysInMonth = computed(() => {
    const [year, month] = this.selectedMonth().split('-').map(Number);
    const totalDays = new Date(year, month, 0).getDate();
    return Array.from({ length: totalDays }, (_, i) => i + 1);
  });

getStatus(employee: any, day: number): string {
  const dateStr = `${this.selectedMonth()}-${day.toString().padStart(2, '0')}`;
  
  const record = employee.attendance_dates.find((d: any) => d.date === dateStr);
  
  if (record?.status === 'Present') return 'P';
  if (record?.status === 'Absent') return 'A';
  return '-'; 
}

openAttendanceForm(employee: any) {
  this.selectedEmployee.set(employee);
  this.showAttendanceForm.set(true);
}

closeAttendanceForm() {
  this.showAttendanceForm.set(false);
  this.selectedEmployee.set(null);
}

onAttendanceSaved() {
  this.closeAttendanceForm();
  this.refreshAttendanceData();
}

refreshAttendanceData() {
  this.apiService.getMonthlyAttendance(
    this.selectedMonth().split('-')[1], 
    this.selectedMonth().split('-')[0]
  ).subscribe(data => {
    console.log('API Response:', data);
    this.attendanceRecords.set(data);
    this.transformToMonthlyResponse(data);
  });
}
}