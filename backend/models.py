from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database import Base


class Employee(Base):
    __tablename__ = "employees"

    ID = Column(Integer, primary_key=True, index=True)
    EmployeeID = Column(String(20), unique=True, index=True, nullable=False)
    FullName = Column(String(100), nullable=False)
    EmailAddress = Column(String(100), unique=True, index=True, nullable=False)
    Department = Column(String(50), nullable=False)
    Status = Column(String(20), server_default="Active", nullable=False)  # Ensure it's never null
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    attendance_records = relationship("Attendance", back_populates="employee")

    def __repr__(self):
        return f"<Employee(ID={self.ID}, EmployeeID='{self.EmployeeID}', name='{self.FullName}')>"


class Attendance(Base):
    __tablename__ = "attendance"

    AttendanceID = Column(Integer, primary_key=True, index=True)
    EmployeeID = Column(String(20), ForeignKey("employees.EmployeeID"), nullable=False)
    AttendanceDate = Column(String(10), nullable=False)  # Format: YYYY-MM-DD
    Status = Column(String(10), nullable=False)  # "Present" or "Absent"
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    employee = relationship("Employee", back_populates="attendance_records")

    def __repr__(self):
        return f"<Attendance(AttendanceID={self.AttendanceID}, EmployeeID='{self.EmployeeID}', date='{self.AttendanceDate}')>"
