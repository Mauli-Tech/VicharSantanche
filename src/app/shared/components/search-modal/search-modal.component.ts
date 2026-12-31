import {
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ChapterItem, DataService, KandItem } from 'src/app/services/data.service';
import { DatabaseService, SearchScope, VerseSearchResult } from 'src/app/services/database.service';
import { SearchStateService } from 'src/app/services/search-state.service';

export interface LocalSearchItem {
  source: 'gita' | 'dnyaneshwari' | 'ramcharitmanas';
  badge: string;
  title: string;
  subtitle: string;
  image: string;
  route: any[];
}

@Component({
  selector: 'app-search-modal',
  templateUrl: './search-modal.component.html'
})
export class SearchModalComponent implements OnInit, OnDestroy {
  @ViewChild('searchInput') searchInputRef?: ElementRef<HTMLInputElement>;

  public isOpen = false;
  public query = '';
  public scope: SearchScope = 'all';
  public localResults: LocalSearchItem[] = [];
  public verseResults: VerseSearchResult[] = [];
  public isSearchingVerses = false;
  public searchError = '';

  public readonly scopes: Array<{ id: SearchScope; label: string }> = [
    { id: 'all', label: 'सर्व ग्रंथ' },
    { id: 'gita', label: 'भगवद्गीता' },
    { id: 'dnyaneshwari', label: 'ज्ञानेश्वरी' },
    { id: 'ramcharitmanas', label: 'श्रीरामचरितमानस' }
  ];

  public readonly quickSuggestions: string[] = [
    'भक्तियोग',
    'कर्मयोग',
    'ध्यान',
    'सुन्दरकाण्ड',
    'मोक्ष',
    'शांती',
    'राम',
    'पसायदान'
  ];

  private sub?: Subscription;
  private debounceTimer?: ReturnType<typeof setTimeout>;
  private activeRequestId = 0;

  constructor(
    private searchState: SearchStateService,
    private dataService: DataService,
    private databaseService: DatabaseService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.sub = this.searchState.state$.subscribe((state) => {
      this.isOpen = state.isOpen;
      if (state.isOpen) {
        this.scope = state.initialScope || 'all';
        if (state.initialQuery) {
          this.query = state.initialQuery;
          this.runSearch();
        } else {
          this.updateLocalResults();
        }
        setTimeout(() => {
          this.searchInputRef?.nativeElement?.focus();
          this.searchInputRef?.nativeElement?.select();
        }, 40);
      }
    });
  }

  @HostListener('window:keydown', ['$event'])
  onGlobalKeydown(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (this.isOpen) {
        this.close();
      } else {
        this.searchState.open('all');
      }
      return;
    }

    if (event.key === 'Escape' && this.isOpen) {
      event.preventDefault();
      this.close();
      return;
    }

    if (!this.isOpen && event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        event.preventDefault();
        this.searchState.open('all');
      }
    }
  }

  close(): void {
    this.searchState.close();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  onQueryInput(event: Event): void {
    this.query = (event.target as HTMLInputElement).value;
    this.runSearch();
  }

  applySuggestion(term: string): void {
    this.query = term;
    this.runSearch();
    this.searchInputRef?.nativeElement?.focus();
  }

  clearQuery(): void {
    this.query = '';
    this.localResults = [];
    this.verseResults = [];
    this.isSearchingVerses = false;
    this.searchError = '';
    this.activeRequestId++;
    this.searchInputRef?.nativeElement?.focus();
  }

  setScope(nextScope: SearchScope): void {
    if (this.scope === nextScope) {
      return;
    }
    this.scope = nextScope;
    this.runSearch();
  }

  openResult(route: any[], queryParams?: Record<string, string | number>): void {
    this.close();
    this.router.navigate(route, queryParams ? { queryParams } : undefined);
  }

  get hasQuery(): boolean {
    return this.query.trim().length > 0;
  }

  get hasAnyResults(): boolean {
    return this.localResults.length > 0 || this.verseResults.length > 0;
  }

  getSourceLabel(source: 'gita' | 'dnyaneshwari' | 'ramcharitmanas'): string {
    if (source === 'gita') return 'भगवद्गीता';
    if (source === 'dnyaneshwari') return 'ज्ञानेश्वरी';
    return 'श्रीरामचरितमानस';
  }

  truncate(text: string, maxLen = 140): string {
    if (!text || text.length <= maxLen) {
      return text;
    }
    return text.slice(0, maxLen).trim() + '…';
  }

  private runSearch(): void {
    this.updateLocalResults();
    this.scheduleVerseSearch();
  }

  private updateLocalResults(): void {
    const q = this.query.trim();
    if (!q) {
      this.localResults = [];
      return;
    }

    const matches: LocalSearchItem[] = [];

    if (this.scope === 'all' || this.scope === 'gita') {
      const gitaHits = this.dataService.adhyayList.filter((ch: ChapterItem) =>
        this.dataService.matchesChapter(ch, q)
      );
      for (const ch of gitaHits.slice(0, 6)) {
        matches.push({
          source: 'gita',
          badge: `भगवद्गीता • ${ch.marathiNo}`,
          title: `${ch.label} — ${ch.title}`,
          subtitle: ch.theme,
          image: ch.image,
          route: ['/gita/adhyay', ch.no]
        });
      }
    }

    if (this.scope === 'all' || this.scope === 'dnyaneshwari') {
      const dnyHits = this.dataService.adhyayList.filter((ch: ChapterItem) =>
        this.dataService.matchesChapter(ch, q)
      );
      for (const ch of dnyHits.slice(0, 6)) {
        matches.push({
          source: 'dnyaneshwari',
          badge: `ज्ञानेश्वरी • ${ch.marathiNo}`,
          title: `${ch.label} — ${ch.title}`,
          subtitle: ch.theme,
          image: ch.image,
          route: ['/dnyaneshwari/adhyay', ch.no]
        });
      }
    }

    if (this.scope === 'all' || this.scope === 'ramcharitmanas') {
      const kandHits = this.dataService.kandList.filter((k: KandItem) =>
        this.dataService.matchesKand(k, q)
      );
      for (const k of kandHits) {
        matches.push({
          source: 'ramcharitmanas',
          badge: `रामचरितमानस • काण्ड ${k.marathiNo}`,
          title: k.title,
          subtitle: k.subtitle,
          image: k.image,
          route: ['/shriramcharitmanas/kand', k.no]
        });
      }
    }

    this.localResults = matches;
  }

  private scheduleVerseSearch(): void {
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }

    const q = this.query.trim();
    if (q.length < 2) {
      this.verseResults = [];
      this.isSearchingVerses = false;
      this.searchError = '';
      this.activeRequestId++;
      return;
    }

    const reqId = ++this.activeRequestId;
    this.isSearchingVerses = true;
    this.searchError = '';

    this.debounceTimer = setTimeout(async () => {
      try {
        const results = await this.databaseService.searchVerses(q, this.scope);
        if (reqId !== this.activeRequestId) {
          return;
        }
        this.verseResults = results;
      } catch (err) {
        console.error(err);
        if (reqId === this.activeRequestId) {
          this.searchError = 'श्लोक शोधताना अडचण आली. कृपया पुन्हा प्रयत्न करा.';
          this.verseResults = [];
        }
      } finally {
        if (reqId === this.activeRequestId) {
          this.isSearchingVerses = false;
        }
      }
    }, 320);
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
    }
  }
}
