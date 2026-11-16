import { Component } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  constructor(
    router: Router,
    activatedRoute: ActivatedRoute,
    title: Title,
    meta: Meta
  ) {
    router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => {
        let route = activatedRoute;
        while (route.firstChild) {
          route = route.firstChild;
        }

        const pageTitle = route.snapshot.data['pageTitle'];
        const pageDescription = route.snapshot.data['pageDescription'];

        if (typeof pageTitle === 'string') {
          title.setTitle(pageTitle);
          meta.updateTag({ property: 'og:title', content: pageTitle });
          meta.updateTag({ name: 'twitter:title', content: pageTitle });
        }

        if (typeof pageDescription === 'string') {
          meta.updateTag({ name: 'description', content: pageDescription });
          meta.updateTag({ property: 'og:description', content: pageDescription });
          meta.updateTag({ name: 'twitter:description', content: pageDescription });
        }
      });
  }
}
