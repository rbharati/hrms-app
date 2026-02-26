from pydantic import BaseModel, EmailStr, field_validator
from datetime import datetime
from typing import Optional, List


class EmployeeBase(BaseModel):
    EmployeeID: str
    FullName: str
    EmailAddress: EmailStr
    Department: str
    Status: str = "Active"


class EmployeeCreate(EmployeeBase):
    pass


class EmployeeUpdate(BaseModel):
    FullName: Optional[str] = None
    EmailAddress: Optional[EmailStr] = None
    Department: Optional[str] = None
    Status: Optional[str] = None


class EmployeeResponse(EmployeeBase):
    ID: int
    Status: str = "Active"  
    created_at: datetime
    updated_at: Optional[datetime] = None

    @field_validator('Status', mode='before')
    @classmethod
    def set_default_status(cls, v):
        return v if v is not None else "Active"

    model_config = {"from_attributes": True}


class AttendanceBase(BaseModel):
    EmployeeID: str
    AttendanceDate: str 
    Status: str  


class AttendanceCreate(AttendanceBase):
    pass


class AttendanceUpdate(BaseModel):
    AttendanceDate: Optional[str] = None
    Status: Optional[str] = None


class AttendanceResponse(AttendanceBase):
    AttendanceID: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    @field_validator('AttendanceDate', mode='before')
    @classmethod
    def convert_date_to_string(cls, v):
        if hasattr(v, 'strftime'):
            return v.strftime('%Y-%m-%d')
        return str(v)

    model_config = {"from_attributes": True}


class MonthlyAttendanceResponse(BaseModel):
    employee_id: str
    employee_name: str
    month: str
    year: int
    total_days: int
    present_days: int
    absent_days: int
    attendance_records: List[AttendanceResponse]

    model_config = {"from_attributes": True}
