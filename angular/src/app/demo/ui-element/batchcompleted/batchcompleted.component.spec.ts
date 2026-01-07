import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BatchcompletedComponent } from './batchcompleted.component';

describe('BatchcompletedComponent', () => {
  let component: BatchcompletedComponent;
  let fixture: ComponentFixture<BatchcompletedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BatchcompletedComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BatchcompletedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
