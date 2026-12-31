import { Component, NgZone, OnDestroy, OnInit } from '@angular/core';
import { SearchStateService } from 'src/app/services/search-state.service';
import { ThemeService } from 'src/app/services/theme.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit, OnDestroy {
  isNavbarOpen = false;
  isScrolled = false;
  readonly isDarkMode$ = this.themeService.isDarkMode$;

  private boundScroll = () => this.onScroll();

  constructor(
    private themeService: ThemeService,
    private searchState: SearchStateService,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.boundScroll, { passive: true });
    });
    this.onScroll();
  }

  private onScroll(): void {
    const nextScrolled = window.scrollY > 18;
    if (nextScrolled !== this.isScrolled) {
      this.ngZone.run(() => {
        this.isScrolled = nextScrolled;
      });
    }
  }

  toggleNavbar(): void {
    this.isNavbarOpen = !this.isNavbarOpen;
  }

  closeNavbar(): void {
    this.isNavbarOpen = false;
  }

  toggleTheme(): void {
    this.themeService.toggleDarkMode();
  }

  openSearch(): void {
    this.closeNavbar();
    this.searchState.open('all');
  }

  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.boundScroll);
  }
}
