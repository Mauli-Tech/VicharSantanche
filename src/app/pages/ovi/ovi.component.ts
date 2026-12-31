import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ChapterItem, DataService } from 'src/app/services/data.service';
import { DatabaseService } from 'src/app/services/database.service';
import { SeoService } from 'src/app/services/seo.service';
import { ThemeService } from 'src/app/services/theme.service';
import { SwipeFeedback } from 'src/app/shared/directives/swipe-nav.directive';

function isOviStart(value: unknown): boolean {
  return value === true || value === 1 ||
    (typeof value === 'string' && ['true', '1'].includes(value.trim().toLowerCase()));
}

function hasFollowingShlok(item: any): boolean {
  return isOviStart(item.after_shlok) || isOviStart(item.ovi_start);
}

function normalizeShlokNumber(value: unknown): string {
  const shlokNumber = Number(value);
  return Number.isFinite(shlokNumber) ? String(shlokNumber) : '';
}

@Component({
  selector: 'app-ovi',
  templateUrl: './ovi.component.html',
  styleUrls: ['./ovi.component.scss']
})
export class OviComponent implements OnInit, OnDestroy {
  public adhyay_no = 0;
  public data: any[] = [];
  public filteredData: any[] = [];
  public adhyay_name = '';
  public chapterMeta?: ChapterItem;

  // Pagination
  public currentPage = 1;
  public itemsPerPage = 500;
  public totalItems = 0;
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
        this.currentPage = 1;
        this.totalItems = 0;
        this.data = [];
        this.filteredData = [];
        this.updateSeo();
        this.getData();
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
      `${item?.ovi_no || ''} ${item?.ovi || ''} ${item?.ovi_arth || ''} ${item?.precedingShlok?.shlok || ''} ${item?.precedingShlok?.arth || ''}`
        .toLowerCase()
        .includes(q)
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
      title: `श्री ज्ञानेश्वरी ${chapterTitle} — ओव्या व मराठी भावार्थ | विचार संतांचे`,
      description: `संत ज्ञानेश्वर महाराज रचित श्री ज्ञानेश्वरी ${chapterTitle}${meta ? ` — ${meta.theme}` : ''}. सर्व ओव्या, मूळ गीता श्लोक आणि सोपा मराठी भावार्थ वाचा (Dnyaneshwari Adhyay ${this.adhyay_no} Marathi).`,
      path: `/dnyaneshwari/adhyay/${this.adhyay_no}`,
      keywords: `ज्ञानेश्वरी अध्याय ${this.adhyay_no}, ${meta?.title || ''}, Dnyaneshwari Adhyay ${this.adhyay_no} Ovi Marathi, भावार्थदीपिका`,
      image: meta?.image || 'assets/art/book-dnyaneshwari.png',
      type: 'article',
      breadcrumbs: [
        { name: 'मुख्यपृष्ठ', path: '/' },
        { name: 'श्री ज्ञानेश्वरी', path: '/dnyaneshwari' },
        { name: chapterTitle, path: `/dnyaneshwari/adhyay/${this.adhyay_no}` }
      ],
      structuredData: {
        '@type': 'Chapter',
        name: `श्री ज्ञानेश्वरी — ${chapterTitle}`,
        position: this.adhyay_no,
        author: {
          '@type': 'Person',
          name: 'संत श्री ज्ञानेश्वर महाराज'
        },
        isPartOf: {
          '@type': 'Book',
          name: 'श्री ज्ञानेश्वरी (भावार्थदीपिका)',
          url: 'https://vicharsantanche.netlify.app/dnyaneshwari'
        }
      }
    });
  }

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  get hasPrevNav(): boolean {
    return this.currentPage > 1 || this.adhyay_no > 1;
  }

  get hasNextNav(): boolean {
    return this.currentPage < this.totalPages || this.adhyay_no < 18;
  }

  get prevNavLabel(): string {
    if (this.currentPage > 1) {
      return `पृष्ठ ${this.currentPage - 1}`;
    }
    return this.adhyay_no > 1 ? `अध्याय ${this.adhyay_no - 1}` : '';
  }

  get nextNavLabel(): string {
    if (this.currentPage < this.totalPages) {
      return `पृष्ठ ${this.currentPage + 1}`;
    }
    return this.adhyay_no < 18 ? `अध्याय ${this.adhyay_no + 1}` : '';
  }

  handlePrevNav(): void {
    if (this.currentPage > 1) {
      this.prevPage();
    } else if (this.adhyay_no > 1) {
      this.router.navigate(['/dnyaneshwari/adhyay', this.adhyay_no - 1]);
    }
  }

  handleNextNav(): void {
    if (this.currentPage < this.totalPages) {
      this.nextPage();
    } else if (this.adhyay_no < 18) {
      this.router.navigate(['/dnyaneshwari/adhyay', this.adhyay_no + 1]);
    }
  }

  onSwipeFeedback(feedback: SwipeFeedback): void {
    this.swipeState = feedback;
  }

  async copyOvi(item: any): Promise<void> {
    const text = [item?.ovi, item?.ovi_arth ? `भावार्थ - ${item.ovi_arth}` : ''].filter(Boolean).join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      this.showToast('ओवी कॉपी झाली ✓');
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

  async getData(): Promise<void> {
    this.isLoading = true;
    this.loadError = null;

    try {
      const result = await this.databaseService.getOvi(this.adhyay_no, this.currentPage, this.itemsPerPage);

      if ('error' in result) {
        console.error(result.error);
        this.data = [];
        this.totalItems = 0;
        this.loadError = 'ओव्या लोड करता आल्या नाहीत. कृपया पुन्हा प्रयत्न करा.';
        return;
      }

      this.totalItems = result.count;
      const ovis = result.data;
      const shlokNumbers = Array.from(new Set(
        ovis
          .filter((item: any) => hasFollowingShlok(item) && item.shlok_no !== null && item.shlok_no !== undefined)
          .map((item: any) => Number(item.shlok_no))
          .filter((shlokNo: number) => Number.isFinite(shlokNo))
      ));

      const shlokResult = await this.databaseService.getShloksByNumbers(this.adhyay_no, shlokNumbers);
      if ('error' in shlokResult) {
        console.error(shlokResult.error);
        this.data = ovis;
        this.loadError = 'संबंधित श्लोक लोड करता आले नाहीत.';
        return;
      }

      const shloksByNumber = new Map(
        shlokResult.data.map((shlok: any) => [normalizeShlokNumber(shlok.shlok_no), shlok])
      );

      this.data = ovis.map((item: any) => ({
        ...item,
        precedingShlok: hasFollowingShlok(item)
          ? shloksByNumber.get(normalizeShlokNumber(item.shlok_no))
          : undefined
      }));
      this.updateFilteredData();

      if (this.data.some((item: any) => hasFollowingShlok(item) && !item.precedingShlok)) {
        this.loadError = 'काही ओव्यांसाठी संबंधित श्लोक उपलब्ध नाही.';
      }
    } catch (error) {
      console.error(error);
      this.data = [];
      this.filteredData = [];
      this.totalItems = 0;
      this.loadError = 'माहिती लोड करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.';
    } finally {
      this.isLoading = false;
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.getData();
    }
  }

  prevPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
    this.querySub?.unsubscribe();
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
  }
}
