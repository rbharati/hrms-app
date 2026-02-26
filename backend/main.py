from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import and_, func, extract
from datetime import datetime
from typing import List, Optional

from database import engine, Base, get_db
from models import Employee, Attendance
from schemas import (
    EmployeeCreate, EmployeeResponse, EmployeeUpdate,
    AttendanceCreate, AttendanceResponse, AttendanceUpdate,
    MonthlyAttendanceResponse
)

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="HRMS Lite API",
    description="A simple HR Management System API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "HRMS Lite API is running", "version": "1.0.0"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.post("/employees/", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
def create_employee(employee: EmployeeCreate, db: Session = Depends(get_db)):
    try:
        existing_employee = db.query(Employee).filter(Employee.EmployeeID == employee.EmployeeID).first()
        if existing_employee:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Employee ID already exists"
            )
        
        existing_email = db.query(Employee).filter(Employee.EmailAddress == employee.EmailAddress).first()
        if existing_email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        db_employee = Employee(**employee.dict())
        db.add(db_employee)
        db.commit()
        db.refresh(db_employee)
        return db_employee
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating employee: {str(e)}"
        )

@app.get("/employees/", response_model=List[EmployeeResponse])
def get_all_employees(db: Session = Depends(get_db)):
    try:
        employees = db.query(
            Employee.ID,
            Employee.EmployeeID,
            Employee.FullName,
            Employee.EmailAddress,
            Employee.Department,
            func.coalesce(Employee.Status, "Active").label('Status'),
            Employee.created_at,
            Employee.updated_at
        ).all()
        
        employee_responses = []
        for emp in employees:
            employee_dict = {
                "ID": emp.ID,
                "EmployeeID": emp.EmployeeID,
                "FullName": emp.FullName,
                "EmailAddress": emp.EmailAddress,
                "Department": emp.Department,
                "Status": emp.Status,
                "created_at": emp.created_at,
                "updated_at": emp.updated_at
            }
            employee_responses.append(EmployeeResponse(**employee_dict))
        
        print(f"Found {len(employee_responses)} employees")
        return employee_responses
    except Exception as e:
        print(f"Error fetching employees: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database error: {str(e)}"
        )

@app.delete("/employees/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_employee(employee_id: str, db: Session = Depends(get_db)):
    employee = db.query(Employee).filter(Employee.EmployeeID == employee_id).first()
    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee not found"
        )
    
    db.delete(employee)
    db.commit()
    return "success"

@app.post("/test-attendance", response_model=AttendanceResponse)
def test_attendance(db: Session = Depends(get_db)):
    try:
        test_attendance = AttendanceCreate(
            EmployeeID="EMP001",
            AttendanceDate="2024-02-26",
            Status="Present"
        )
        
        db_attendance = Attendance(**test_attendance.dict())
        db.add(db_attendance)
        db.commit()
        db.refresh(db_attendance)
        
        return db_attendance
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating test attendance: {str(e)}"
        )

@app.post("/attendance/mark", response_model=AttendanceResponse)
def mark_attendance(
    employee_id: str,
    date: str,
    status: str,
    db: Session = Depends(get_db)
):
    employee = db.query(Employee).filter(Employee.EmployeeID == employee_id).first()
    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee not found"
        )
    
    if status not in ["Present", "Absent"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Status must be 'Present' or 'Absent'"
        )
    
    existing_attendance = db.query(Attendance).filter(
        and_(Attendance.EmployeeID == employee_id, Attendance.AttendanceDate == str(date))
    ).first()
    
    if existing_attendance:
        existing_attendance.Status = status
        db.commit()
        db.refresh(existing_attendance)
        return existing_attendance
    else:
        attendance_data = {
            "EmployeeID": employee_id,
            "AttendanceDate": str(date),
            "Status": status
        }
        
        db_attendance = Attendance(**attendance_data)
        db.add(db_attendance)
        db.commit()
        db.refresh(db_attendance)
        return db_attendance

@app.get("/attendance/monthly/{month}/{year}")
def get_monthly_attendance(month: str, year: int, db: Session = Depends(get_db)):
    try:
        all_attendance = db.query(Attendance).all()
        print(f"Total attendance records in database: {len(all_attendance)}")
        for att in all_attendance:
            print(f"  - {att.EmployeeID}: {att.AttendanceDate} ({att.Status})")
        
        employees = db.query(Employee).all()
        
        monthly_attendance = []
        
        for employee in employees:
            attendance_records = db.query(Attendance).filter(
                and_(
                    Attendance.EmployeeID == employee.EmployeeID,
                    Attendance.AttendanceDate.like(f"{year}-{month.zfill(2)}-%")
                )
            ).all()
            
            print(f"Employee {employee.EmployeeID}: Found {len(attendance_records)} attendance records for {year}-{month.zfill(2)}")
            
            employee_attendance = {
                "employee_id": employee.EmployeeID,
                "employee_name": employee.FullName,
                "department": employee.Department,
                "attendance_dates": []
            }
            
            for att in attendance_records:
                employee_attendance["attendance_dates"].append({
                    "date": str(att.AttendanceDate) if hasattr(att.AttendanceDate, 'strftime') else str(att.AttendanceDate),
                    "status": att.Status
                })
            
            monthly_attendance.append(employee_attendance)
        
        return {
            "month": month,
            "year": year,
            "employees": monthly_attendance
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching monthly attendance: {str(e)}"
        )

@app.get("/attendance/employee/{employee_id}", response_model=List[AttendanceResponse])
def view_attendance(employee_id: str, db: Session = Depends(get_db)):
    employee = db.query(Employee).filter(Employee.EmployeeID == employee_id).first()
    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee not found"
        )
    
    attendance = db.query(Attendance).filter(Attendance.EmployeeID == employee_id).all()
    
    attendance_responses = []
    for att in attendance:
        attendance_dict = {
            "AttendanceID": att.AttendanceID,
            "EmployeeID": att.EmployeeID,
            "AttendanceDate": str(att.AttendanceDate) if hasattr(att.AttendanceDate, 'strftime') else str(att.AttendanceDate),
            "Status": att.Status,
            "created_at": att.created_at,
            "updated_at": att.updated_at
        }
        attendance_responses.append(AttendanceResponse(**attendance_dict))
    
    return attendance_responses

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
