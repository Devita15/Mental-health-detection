import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IssueBookFormComponent } from './issue-book-form.component';

describe('IssueBookFormComponent', () => {
  let component: IssueBookFormComponent;
  let fixture: ComponentFixture<IssueBookFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IssueBookFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IssueBookFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
