import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttendanceRowComponent } from './attendance-row.component';

describe('AttendanceRowComponent', () => {
  let component: AttendanceRowComponent;
  let fixture: ComponentFixture<AttendanceRowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AttendanceRowComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AttendanceRowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
