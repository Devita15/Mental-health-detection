import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentBatchesComponent } from './student-batches.component';

describe('StudentBatchesComponent', () => {
  let component: StudentBatchesComponent;
  let fixture: ComponentFixture<StudentBatchesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentBatchesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StudentBatchesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
