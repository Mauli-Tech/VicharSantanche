import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeComponent],
      imports: [RouterTestingModule],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should show a direct link for each featured book', () => {
    const cards: NodeListOf<HTMLAnchorElement> = fixture.nativeElement.querySelectorAll('.book-card');

    expect(cards.length).toBe(3);
    expect(cards[0].getAttribute('href')).toBe('/gita');
    expect(cards[1].getAttribute('href')).toBe('/dnyaneshwari');
    expect(cards[2].getAttribute('href')).toBe('/shriramcharitmanas');
  });
});
