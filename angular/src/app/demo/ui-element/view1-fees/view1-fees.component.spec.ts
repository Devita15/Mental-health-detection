import { ComponentFixture, TestBed } from '@angular/core/testing';

import { View1FeesComponent } from './view1-fees.component';

describe('View1FeesComponent', () => {
  let component: View1FeesComponent;
  let fixture: ComponentFixture<View1FeesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [View1FeesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(View1FeesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
