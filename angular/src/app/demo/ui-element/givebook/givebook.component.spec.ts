import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GivebookComponent } from './givebook.component';

describe('GivebookComponent', () => {
  let component: GivebookComponent;
  let fixture: ComponentFixture<GivebookComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GivebookComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GivebookComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
