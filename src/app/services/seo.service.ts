import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface SeoConfig {
  title: string;
  description: string;
  path: string;
  keywords?: string;
  image?: string;
  type?: 'website' | 'article' | 'book';
  breadcrumbs?: BreadcrumbItem[];
  structuredData?: Record<string, unknown>;
}

const SITE_URL = 'https://vicharsantanche.netlify.app';
const DEFAULT_IMAGE = `${SITE_URL}/assets/art/book-gita.jpg`;
const DYNAMIC_LD_ID = 'dynamic-seo-jsonld';

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  constructor(
    private title: Title,
    private meta: Meta,
    @Inject(DOCUMENT) private doc: Document
  ) {}

  update(config: SeoConfig): void {
    const cleanPath = this.normalizePath(config.path);
    const canonicalUrl = `${SITE_URL}${cleanPath}`;
    const imageUrl = this.resolveImageUrl(config.image);
    const ogType = config.type || 'website';

    this.title.setTitle(config.title);

    this.meta.updateTag({ name: 'description', content: config.description });
    if (config.keywords) {
      this.meta.updateTag({ name: 'keywords', content: config.keywords });
    }

    // Open Graph
    this.meta.updateTag({ property: 'og:type', content: ogType });
    this.meta.updateTag({ property: 'og:title', content: config.title });
    this.meta.updateTag({ property: 'og:description', content: config.description });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ property: 'og:image', content: imageUrl });

    // Twitter
    this.meta.updateTag({ name: 'twitter:title', content: config.title });
    this.meta.updateTag({ name: 'twitter:description', content: config.description });
    this.meta.updateTag({ name: 'twitter:image', content: imageUrl });

    this.updateCanonical(canonicalUrl);
    this.updateStructuredData(config, canonicalUrl, imageUrl);
  }

  private normalizePath(path: string): string {
    if (!path || path === '/') {
      return '/';
    }
    const stripped = path.split('?')[0].split('#')[0];
    return stripped.startsWith('/') ? stripped : `/${stripped}`;
  }

  private resolveImageUrl(image?: string): string {
    if (!image) {
      return DEFAULT_IMAGE;
    }
    if (image.startsWith('http://') || image.startsWith('https://')) {
      return image;
    }
    const normalized = image.startsWith('/') ? image : `/${image}`;
    return `${SITE_URL}${normalized}`;
  }

  private updateCanonical(url: string): void {
    let link = this.doc.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.doc.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private updateStructuredData(config: SeoConfig, canonicalUrl: string, imageUrl: string): void {
    const graph: Array<Record<string, unknown>> = [];

    if (config.breadcrumbs && config.breadcrumbs.length > 0) {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: config.breadcrumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          item: `${SITE_URL}${this.normalizePath(crumb.path)}`
        }))
      });
    }

    if (config.structuredData) {
      graph.push({
        url: canonicalUrl,
        image: imageUrl,
        inLanguage: 'mr',
        ...config.structuredData
      });
    }

    const existing = this.doc.getElementById(DYNAMIC_LD_ID);
    if (graph.length === 0) {
      existing?.remove();
      return;
    }

    const script = existing || this.doc.createElement('script');
    script.id = DYNAMIC_LD_ID;
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph
    });

    if (!existing) {
      this.doc.head.appendChild(script);
    }
  }
}
