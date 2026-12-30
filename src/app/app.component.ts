import { Component } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { routeAnimations } from './app.animations';
import { SeoService } from './services/seo.service';
import { ThemeService } from './services/theme.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  animations: [routeAnimations]
})
export class AppComponent {
  constructor(
    router: Router,
    activatedRoute: ActivatedRoute,
    seoService: SeoService,
    // Initialize ThemeService on startup so saved dark/font preferences apply immediately
    _themeService: ThemeService
  ) {
    // Gracefully redirect legacy hash URLs (e.g. /#/gita -> /gita) so bookmarks never break
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#/')) {
      const legacyPath = window.location.hash.slice(1);
      router.navigateByUrl(legacyPath, { replaceUrl: true });
    }

    router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        let route = activatedRoute;
        while (route.firstChild) {
          route = route.firstChild;
        }

        const data = route.snapshot.data;
        const pageTitle = data['pageTitle'];
        const pageDescription = data['pageDescription'];

        if (typeof pageTitle === 'string' && typeof pageDescription === 'string') {
          seoService.update({
            title: pageTitle,
            description: pageDescription,
            path: event.urlAfterRedirects || '/',
            keywords: typeof data['pageKeywords'] === 'string' ? data['pageKeywords'] : undefined,
            image: typeof data['pageImage'] === 'string' ? data['pageImage'] : undefined
          });
        }
      });
  }

  prepareRoute(outlet: RouterOutlet): string {
    return outlet?.activatedRouteData?.['animation'] || outlet?.activatedRoute?.snapshot?.url?.join('/') || 'root';
  }
}
