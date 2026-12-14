import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogListPage } from './log-list-page';

describe('LogListPage', () => {
  let component: LogListPage;
  let fixture: ComponentFixture<LogListPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LogListPage],
    }).compileComponents();

    fixture = TestBed.createComponent(LogListPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
