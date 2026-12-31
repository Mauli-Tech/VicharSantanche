import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { DataService, KandItem } from 'src/app/services/data.service';
import { DatabaseService } from 'src/app/services/database.service';
import { SeoService } from 'src/app/services/seo.service';
import { ThemeService } from 'src/app/services/theme.service';
import { SwipeFeedback } from 'src/app/shared/directives/swipe-nav.directive';

@Component({
  selector: 'app-chaupai',
  templateUrl: './chaupai.component.html',
  styleUrls: ['./chaupai.component.scss']
})
export class ChaupaiComponent implements OnInit, OnDestroy {
  public kand_no = 0;
  public sopan_no = 0;
  public data: any[] = [];
  public filteredData: any[] = [];
  public kand_name = '';
  public sopan_name = '';
  public kandMeta?: KandItem;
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
    private databaseService: DatabaseService,
    private dataService: DataService,
    private router: Router,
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
      const nextKand = Number(params['kand_no']);
      const nextSopan = Number(params['sopan_no']);
      if (Number.isFinite(nextKand) && Number.isFinite(nextSopan)) {
        this.kand_no = nextKand;
        this.sopan_no = nextSopan;
        this.kand_name = this.dataService.kandName[this.kand_no] || '';
        this.kandMeta = this.dataService.getKandMeta(this.kand_no);
        this.updateSeo();
        this.getData(this.sopan_no);
      }
    });
  }

  private updateFilteredData(): void {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) {
      this.filteredData = this.data || [];
      return;
    }
    this.filteredData = (this.data || []).filter((item) =>
      `${item?.chaupai || ''} ${item?.arth || ''}`.toLowerCase().includes(q)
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
    const kandTitle = (this.kandMeta?.title || this.kand_name || `काण्ड ${this.kand_no}`).trim();
    const sopanTitle = this.sopan_name || `सोपान ${this.sopan_no}`;
    this.seoService.update({
      title: `${sopanTitle} — ${kandTitle} | श्रीरामचरितमानस | विचार संतांचे`,
      description: `श्रीरामचरितमानस ${kandTitle} मधील ${sopanTitle} — मूळ चौपाया आणि सोपा मराठी भावार्थ ऑनलाइन वाचा.`,
      path: `/shriramcharitmanas/kand/${this.kand_no}/${this.sopan_no}`,
      keywords: `श्रीरामचरितमानस ${kandTitle}, ${sopanTitle}, रामचरितमानस चौपाया मराठी`,
      image: this.kandMeta?.image?.endsWith('.jpg') ? this.kandMeta.image : 'assets/Ramcharitmanas.jpg',
      type: 'article',
      breadcrumbs: [
        { name: 'मुख्यपृष्ठ', path: '/' },
        { name: 'श्रीरामचरितमानस', path: '/shriramcharitmanas' },
        { name: kandTitle, path: `/shriramcharitmanas/kand/${this.kand_no}` },
        { name: sopanTitle, path: `/shriramcharitmanas/kand/${this.kand_no}/${this.sopan_no}` }
      ]
    });
  }

  get hasPrev(): boolean {
    return this.sopan_no > 1;
  }

  get prevLabel(): string {
    return this.hasPrev ? `सोपान ${this.sopan_no - 1}` : '';
  }

  get nextLabel(): string {
    return `सोपान ${this.sopan_no + 1}`;
  }

  goToPrev(): void {
    if (this.hasPrev) {
      this.router.navigate(['/shriramcharitmanas/kand', this.kand_no, this.sopan_no - 1]);
    }
  }

  goToNext(): void {
    this.router.navigate(['/shriramcharitmanas/kand', this.kand_no, this.sopan_no + 1]);
  }

  onSwipeFeedback(feedback: SwipeFeedback): void {
    this.swipeState = feedback;
  }

  async copyChaupai(item: any): Promise<void> {
    const text = [item?.chaupai, item?.arth ? `अर्थ - ${item.arth}` : ''].filter(Boolean).join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      this.showToast('चौपाई कॉपी झाली ✓');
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

  async getData(sopan_no: number): Promise<void> {
    this.isLoading = true;
    this.loadError = null;
    this.data = [];

    try {
      const [chaupaiResult, sopanResult] = await Promise.all([
        this.databaseService.getChaupai(this.kand_no, sopan_no),
        this.databaseService.getSopanDetails(this.kand_no, sopan_no)
      ]);

      if (!Array.isArray(chaupaiResult) || !Array.isArray(sopanResult)) {
        const errorResult = !Array.isArray(chaupaiResult) ? chaupaiResult : sopanResult;
        console.error('Unexpected chaupai or sopan query result:', errorResult);
        this.data = [];
        this.loadError = 'चौपाया लोड करता आल्या नाहीत. कृपया पुन्हा प्रयत्न करा.';
        return;
      }

      this.data = chaupaiResult;
      this.updateFilteredData();
      this.sopan_name = sopanResult[0]?.sopan_name || '';
      this.updateSeo();
    } catch (error) {
      console.error(error);
      this.data = [];
      this.filteredData = [];
      this.loadError = 'चौपाया लोड करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.';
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
