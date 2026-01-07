import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CounsellerDashboardComponent } from './counseller-dashboard.component';

describe('CounsellerDashboardComponent', () => {
  let component: CounsellerDashboardComponent;
  let fixture: ComponentFixture<CounsellerDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CounsellerDashboardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CounsellerDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
