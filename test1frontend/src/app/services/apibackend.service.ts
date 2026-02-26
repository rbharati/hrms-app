
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Employee, Attendance } from '../models/hrms.models';

@Injectable({
  providedIn: 'root'
})
export class ApibackendService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8000';

  employees = signal<Employee[]>([]);
  loading = signal<boolean>(false);

  getAllEmployees(): Observable<Employee[]> {
    this.loading.set(true);
    return this.http.get<Employee[]>(`${this.apiUrl}/employees/`).pipe(
      tap(data => {
        this.employees.set(data);
        this.loading.set(false);
      })
    );
  }

  addEmployee(employee: Employee): Observable<Employee> {
    return this.http.post<Employee>(`${this.apiUrl}/employees/`, employee);
  }

  deleteEmployee(employeeId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/employees/${employeeId}`);
  }

  markAttendance(employeeId: string, date: string, status: string): Observable<Attendance> {
    const params = new HttpParams()
      .set('employee_id', employeeId)
      .set('date', date)
      .set('status', status);

    return this.http.post<Attendance>(`${this.apiUrl}/attendance/mark`, {}, { params });
  }

  getEmployeeAttendance(employeeId: string): Observable<Attendance[]> {
    return this.http.get<Attendance[]>(`${this.apiUrl}/attendance/employee/${employeeId}`);
  }

  getMonthlyAttendance(month: string, year: string): Observable<Attendance[]> {
    return this.http.get<Attendance[]>(`${this.apiUrl}/attendance/monthly/${month}/${year}`);
  }
}