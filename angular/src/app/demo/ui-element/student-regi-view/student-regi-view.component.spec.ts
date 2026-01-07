import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StudentRegiViewComponent } from './student-regi-view.component';

describe('StudentRegiViewComponent', () => {
  let component: StudentRegiViewComponent;
  let fixture: ComponentFixture<StudentRegiViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentRegiViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StudentRegiViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
