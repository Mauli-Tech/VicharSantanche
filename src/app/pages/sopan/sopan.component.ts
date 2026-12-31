import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { DataService, KandItem } from 'src/app/services/data.service';
import { DatabaseService } from 'src/app/services/database.service';
import { SearchStateService } from 'src/app/services/search-state.service';
import { SeoService } from 'src/app/services/seo.service';
import { SwipeFeedback } from 'src/app/shared/directives/swipe-nav.directive';

@Component({
  selector: 'app-sopan',
  templateUrl: './sopan.component.html',
  styleUrls: ['./sopan.component.scss']
})
export class SopanComponent implements OnInit, OnDestroy {
  public kand_no = 0;
  public data: any[] = [];
  public kand_name = '';
  public kandMeta?: KandItem;
  public isLoading = false;
  public loadError: string | null = null;
  public readonly loadingPlaceholders = [1, 2, 3];
  public swipeState: SwipeFeedback = { direction: null, progress: 0 };
  public searchQuery = '';

  private routeSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private databaseService: DatabaseService,
    private dataService: DataService,
    private router: Router,
    private seoService: SeoService,
    private searchState: SearchStateService
  ) {}

  ngOnInit(): void {
    this.routeSub = this.route.params.subscribe((params) => {
      const nextKand = Number(params['kand_no']);
      if (Number.isFinite(nextKand) && nextKand > 0) {
        this.kand_no = nextKand;
        this.kand_name = this.dataService.kandName[this.kand_no] || '';
        this.kandMeta = this.dataService.getKandMeta(this.kand_no);
        this.updateSeo();
        this.getData(this.kand_no);
      }
    });
  }

  private updateSeo(): void {
    const meta = this.kandMeta;
    const titleName = (meta?.title || this.kand_name || `काण्ड ${this.kand_no}`).trim();
    this.seoService.update({
      title: `श्रीरामचरितमानस ${titleName} — सर्व सोपान व चौपाया | विचार संतांचे`,
      description: `गोस्वामी तुलसीदास रचित श्रीरामचरितमानस ${titleName}${meta ? ` (${meta.subtitle})` : ''} मधील सर्व सोपान आणि चौपाया मराठीत वाचा.`,
      path: `/shriramcharitmanas/kand/${this.kand_no}`,
      keywords: `श्रीरामचरितमानस ${titleName}, ${titleName} मराठी, Ramcharitmanas Kand ${this.kand_no}`,
      image: meta?.image?.endsWith('.jpg') ? meta.image : 'assets/Ramcharitmanas.jpg',
      type: 'article',
      breadcrumbs: [
        { name: 'मुख्यपृष्ठ', path: '/' },
        { name: 'श्रीरामचरितमानस', path: '/shriramcharitmanas' },
        { name: titleName, path: `/shriramcharitmanas/kand/${this.kand_no}` }
      ],
      structuredData: {
        '@type': 'Chapter',
        name: `श्रीरामचरितमानस — ${titleName}`,
        position: this.kand_no,
        isPartOf: {
          '@type': 'Book',
          name: 'श्रीरामचरितमानस',
          url: 'https://vicharsantanche.netlify.app/shriramcharitmanas'
        }
      }
    });
  }

  get hasPrev(): boolean {
    return this.kand_no > 1;
  }

  get hasNext(): boolean {
    return this.kand_no < 7;
  }

  get prevLabel(): string {
    return this.hasPrev ? (this.dataService.kandName[this.kand_no - 1] || '').trim() : '';
  }

  get nextLabel(): string {
    return this.hasNext ? (this.dataService.kandName[this.kand_no + 1] || '').trim() : '';
  }

  goToPrev(): void {
    if (this.hasPrev) {
      this.router.navigate(['/shriramcharitmanas/kand', this.kand_no - 1]);
    }
  }

  goToNext(): void {
    if (this.hasNext) {
      this.router.navigate(['/shriramcharitmanas/kand', this.kand_no + 1]);
    }
  }

  onSwipeFeedback(feedback: SwipeFeedback): void {
    this.swipeState = feedback;
  }

  async getData(kand_no: number): Promise<void> {
    this.isLoading = true;
    this.loadError = null;
    this.data = [];

    try {
      const result = await this.databaseService.getSopan(kand_no);
      if (!Array.isArray(result)) {
        console.error('Unexpected sopan query result:', result);
        this.data = [];
        this.loadError = 'सोपान लोड करता आले नाहीत. कृपया पुन्हा प्रयत्न करा.';
        return;
      }

      this.data = result;
    } catch (error) {
      console.error(error);
      this.data = [];
      this.loadError = 'सोपान लोड करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.';
    } finally {
      this.isLoading = false;
    }
  }

  get filteredData(): any[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) {
      return this.data;
    }
    return this.data.filter((item) =>
      `${item?.sopan_no || ''} ${item?.sopan_name || ''}`.toLowerCase().includes(q)
    );
  }

  onSearchInput(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
  }

  clearSearch(): void {
    this.searchQuery = '';
  }

  searchInRamcharitmanas(): void {
    this.searchState.open('ramcharitmanas', this.searchQuery.trim());
  }

  openChaupaiPage(sopan_no: any): void {
    this.router.navigate([`shriramcharitmanas/kand/${this.kand_no}/${sopan_no}`]);
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }
}
