// src/app/core/models/hrms.models.ts

export interface Employee {
  ID?: number;
  EmployeeID: string;
  FullName: string;
  EmailAddress: string;
  Department: string;
  Status?: string;
}

export interface Attendance {
  AttendanceID?: number;
  EmployeeID: string;
  AttendanceDate: string;
  Status: 'Present' | 'Absent';
  created_at?: string;
  updated_at?: string;
}

export interface MonthlyResponse {
  month: string;
  year: number;
  employees: {
    employee_id: string;
    employee_name: string;
    department: string;
    attendance_dates: {
      date: string;
      status: 'Present' | 'Absent';
    }[];
  }[];
}