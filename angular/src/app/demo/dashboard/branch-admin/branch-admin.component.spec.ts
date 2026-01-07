import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BranchAdminComponent } from './branch-admin.component';

describe('BranchAdminComponent', () => {
  let component: BranchAdminComponent;
  let fixture: ComponentFixture<BranchAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BranchAdminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BranchAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
