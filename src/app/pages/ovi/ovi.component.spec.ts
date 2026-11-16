import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { DataService } from 'src/app/services/data.service';
import { DatabaseService } from 'src/app/services/database.service';
import { OviComponent } from './ovi.component';

describe('OviComponent', () => {
  let fixture: ComponentFixture<OviComponent>;
  let databaseService: jasmine.SpyObj<DatabaseService>;

  beforeEach(async () => {
    databaseService = jasmine.createSpyObj<DatabaseService>(
      'DatabaseService',
      ['getOvi', 'getShloksByNumbers']
    );
    databaseService.getOvi.and.returnValue(Promise.resolve({
      data: [
        { ovi_no: 1, ovi: 'पहिली ओवी', ovi_arth: 'पहिला अर्थ', after_shlok: true, shlok_no: 5 },
        { ovi_no: 2, ovi: 'दुसरी ओवी', ovi_arth: 'दुसरा अर्थ', ovi_start: false, shlok_no: null }
      ],
      count: 2
    }));
    databaseService.getShloksByNumbers.and.returnValue(Promise.resolve({
      data: [{ adhyay_no: 1, shlok_no: 5, shlok: 'संबंधित श्लोक', arth: 'श्लोकाचा अर्थ' }]
    }));

    await TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [OviComponent],
      providers: [
        { provide: ActivatedRoute, useValue: { params: of({ adhyay_no: '1' }) } },
        { provide: DatabaseService, useValue: databaseService },
        { provide: DataService, useValue: { adhyayName: { 1: 'अध्याय पहिला' } } }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(OviComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render a referenced shlok and meaning before its ovi', () => {
    const text = fixture.nativeElement.querySelector('.shlok-container').textContent;

    expect(text.indexOf('संबंधित श्लोक')).toBeLessThan(text.indexOf('पहिली ओवी'));
    expect(text.indexOf('श्लोकाचा अर्थ')).toBeLessThan(text.indexOf('पहिली ओवी'));
    expect(fixture.nativeElement.querySelectorAll('.preceding-shlok').length).toBe(1);
  });

  it('should fetch only the distinct shlok numbers marked on the page', () => {
    expect(databaseService.getShloksByNumbers).toHaveBeenCalledOnceWith(1, [5]);
  });
});
