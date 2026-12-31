import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ChapterItem, DataService } from 'src/app/services/data.service';
import { DatabaseService } from 'src/app/services/database.service';
import { SeoService } from 'src/app/services/seo.service';
import { ThemeService } from 'src/app/services/theme.service';
import { SwipeFeedback } from 'src/app/shared/directives/swipe-nav.directive';

@Component({
  selector: 'app-shlok',
  templateUrl: './shlok.component.html',
  styleUrls: ['./shlok.component.scss'],
})
export class ShlokComponent implements OnInit, OnDestroy {
  public adhyay_no = 0;
  public data: any[] = [];
  public filteredData: any[] = [];
  public adhyay_name = '';
  public chapterMeta?: ChapterItem;
  public isLoading = false;
  public loadError: string | null = null;
  public readonly loadingPlaceholders = [1, 2, 3];
  public swipeState: SwipeFeedback = { direction: null, progress: 0 };
  public toastMessage = '';
  public searchQuery = '';
  public readonly readingMode$ = this.themeService.readingMode$;

  private routeSub?: Subscription;
  private querySub?: Subscription;
  private toastTimer?: ReturnType<typeof setTimeout>;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private databaseService: DatabaseService,
    private dataService: DataService,
    private seoService: SeoService,
    private themeService: ThemeService
  ) {}

  ngOnInit(): void {
    this.querySub = this.route.queryParams.subscribe((qp) => {
      if (typeof qp['q'] === 'string') {
        this.searchQuery = qp['q'];
        this.updateFilteredData();
      }
    });

    this.routeSub = this.route.params.subscribe((params) => {
      const nextAdhyay = Number(params['adhyay_no']);
      if (Number.isFinite(nextAdhyay) && nextAdhyay > 0) {
        this.adhyay_no = nextAdhyay;
        this.adhyay_name = this.dataService.adhyayName[this.adhyay_no] || '';
        this.chapterMeta = this.dataService.getAdhyayMeta(this.adhyay_no);
        this.updateSeo();
        this.getData(this.adhyay_no);
      }
    });
  }

  private updateFilteredData(): void {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) {
      this.filteredData = this.data;
      return;
    }
    this.filteredData = this.data.filter((item) =>
      `${item?.shlok_no || ''} ${item?.shlok || ''} ${item?.arth || ''}`.toLowerCase().includes(q)
    );
  }

  onSearchInput(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
    this.updateFilteredData();
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.updateFilteredData();
  }

  private updateSeo(): void {
    const meta = this.chapterMeta;
    const chapterTitle = meta ? `${meta.label} (${meta.title})` : `अध्याय ${this.adhyay_no}`;
    this.seoService.update({
      title: `भगवद्गीता ${chapterTitle} — श्लोक व मराठी अर्थ | विचार संतांचे`,
      description: `श्रीमद्भगवद्गीता ${chapterTitle}${meta ? ` — ${meta.theme}` : ''}. सर्व संस्कृत श्लोक आणि सोपा मराठी अर्थ ऑनलाइन वाचा (Bhagavad Gita Adhyay ${this.adhyay_no} in Marathi).`,
      path: `/gita/adhyay/${this.adhyay_no}`,
      keywords: `भगवद्गीता अध्याय ${this.adhyay_no}, ${meta?.title || ''}, Bhagavad Gita Chapter ${this.adhyay_no} Marathi, गीता श्लोक अर्थ`,
      image: meta?.image || 'assets/art/book-gita.jpg',
      type: 'article',
      breadcrumbs: [
        { name: 'मुख्यपृष्ठ', path: '/' },
        { name: 'श्रीमद्भगवद्गीता', path: '/gita' },
        { name: chapterTitle, path: `/gita/adhyay/${this.adhyay_no}` }
      ],
      structuredData: {
        '@type': 'Chapter',
        name: `श्रीमद्भगवद्गीता — ${chapterTitle}`,
        position: this.adhyay_no,
        isPartOf: {
          '@type': 'Book',
          name: 'श्रीमद्भगवद्गीता (मराठी अर्थ)',
          url: 'https://vicharsantanche.netlify.app/gita'
        }
      }
    });
  }

  get hasPrev(): boolean {
    return this.adhyay_no > 1;
  }

  get hasNext(): boolean {
    return this.adhyay_no < 18;
  }

  get prevLabel(): string {
    return this.hasPrev ? `अध्याय ${this.adhyay_no - 1}` : '';
  }

  get nextLabel(): string {
    return this.hasNext ? `अध्याय ${this.adhyay_no + 1}` : '';
  }

  goToPrev(): void {
    if (this.hasPrev) {
      this.router.navigate(['/gita/adhyay', this.adhyay_no - 1]);
    }
  }

  goToNext(): void {
    if (this.hasNext) {
      this.router.navigate(['/gita/adhyay', this.adhyay_no + 1]);
    }
  }

  onSwipeFeedback(feedback: SwipeFeedback): void {
    this.swipeState = feedback;
  }

  async copyVerse(item: any): Promise<void> {
    const text = [item?.shlok, item?.arth ? `अर्थ - ${item.arth}` : ''].filter(Boolean).join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      this.showToast('श्लोक कॉपी झाला ✓');
    } catch {
      this.showToast('कॉपी करता आले नाही');
    }
  }

  public showToast(message: string): void {
    this.toastMessage = message;
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.toastTimer = setTimeout(() => {
      this.toastMessage = '';
    }, 2200);
  }

  async getData(adhyay_no: number): Promise<void> {
    this.isLoading = true;
    this.loadError = null;
    this.data = [];

    try {
      const result = await this.databaseService.getAdhyay(adhyay_no);
      if (!Array.isArray(result)) {
        console.error('Unexpected shlok query result:', result);
        this.data = [];
        this.loadError = 'श्लोक लोड करता आले नाहीत. कृपया पुन्हा प्रयत्न करा.';
        return;
      }

      this.data = result;
      this.updateFilteredData();
    } catch (error) {
      console.error(error);
      this.data = [];
      this.filteredData = [];
      this.loadError = 'श्लोक लोड करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.';
    } finally {
      this.isLoading = false;
    }
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
    this.querySub?.unsubscribe();
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
  }
}
