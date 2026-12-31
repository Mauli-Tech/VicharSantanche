import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef
} from '@angular/core';
import { ThemeService } from 'src/app/services/theme.service';
import { SwipeFeedback } from '../../directives/swipe-nav.directive';

const MARATHI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export function toMarathiNumber(value: number): string {
  return String(Math.max(0, Math.floor(value)))
    .split('')
    .map((ch) => MARATHI_DIGITS[Number(ch)] ?? ch)
    .join('');
}

@Component({
  selector: 'app-book-reader',
  templateUrl: './book-reader.component.html'
})
export class BookReaderComponent implements OnInit, OnChanges, OnDestroy {
  @Input() items: any[] = [];
  @Input() itemsPerPage = 2;
  @Input() bookTitle = '';
  @Input() chapterTitle = '';
  @Input() chapterTheme = '';
  @Input() chapterImage = '';
  @Input() verseUnitLabel = 'श्लोक';
  @Input() bookmarkKey = '';
  @Input() hasPrevChapter = false;
  @Input() hasNextChapter = false;
  @Input() prevChapterLabel = 'मागील अध्याय';
  @Input() nextChapterLabel = 'पुढील अध्याय';
  @Input() itemTemplate!: TemplateRef<any>;

  @Output() prevChapter = new EventEmitter<void>();
  @Output() nextChapter = new EventEmitter<void>();
  @Output() bookmarkToast = new EventEmitter<string>();

  public pages: Array<{ items: any[]; startIndex: number }> = [];
  public currentStep = 0; // In spread mode: spread index (0..totalSteps-1). In mobile mode: page index.
  public isSpread = true;
  public flipDirection: 'next' | 'prev' | null = null;
  public isFlipping = false;
  public savedBookmarkStep: number | null = null;
  public swipeState: SwipeFeedback = { direction: null, progress: 0 };

  readonly pageSound$ = this.themeService.pageSound$;

  private flipTimer?: ReturnType<typeof setTimeout>;
  private reducedMotion = false;

  constructor(private themeService: ThemeService) {}

  ngOnInit(): void {
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.updateViewportMode();
    this.rebuildPages();
    this.loadBookmark();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['items'] || changes['itemsPerPage']) {
      this.rebuildPages();
      this.currentStep = 0;
    }
    if (changes['bookmarkKey'] || changes['items']) {
      this.loadBookmark();
    }
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    const prevSpread = this.isSpread;
    this.updateViewportMode();
    if (prevSpread !== this.isSpread) {
      this.currentStep = Math.min(this.currentStep, Math.max(0, this.totalSteps - 1));
    }
  }

  private updateViewportMode(): void {
    this.isSpread = typeof window !== 'undefined' ? window.innerWidth >= 880 : true;
  }

  private rebuildPages(): void {
    const perPage = Math.max(1, this.itemsPerPage);
    const list = Array.isArray(this.items) ? this.items : [];
    const built: Array<{ items: any[]; startIndex: number }> = [];

    for (let i = 0; i < list.length; i += perPage) {
      built.push({
        items: list.slice(i, i + perPage),
        startIndex: i
      });
    }

    this.pages = built;
  }

  private loadBookmark(): void {
    if (!this.bookmarkKey) {
      this.savedBookmarkStep = null;
      return;
    }
    const saved = this.themeService.getBookmark(this.bookmarkKey);
    if (saved !== null && saved >= 0 && saved < this.totalSteps) {
      this.savedBookmarkStep = saved;
    } else {
      this.savedBookmarkStep = null;
    }
  }

  /**
   * In desktop spread mode:
   * - Spread 0: Left = Illustrated Chapter Frontispiece, Right = pages[0]
   * - Spread k (k >= 1): Left = pages[2*k - 1], Right = pages[2*k]
   * In mobile single-page mode:
   * - Step k: pages[k]
   */
  get totalSteps(): number {
    if (!this.pages.length) {
      return 0;
    }
    if (!this.isSpread) {
      return this.pages.length;
    }
    return 1 + Math.ceil(Math.max(0, this.pages.length - 1) / 2);
  }

  get showFrontispieceOnLeft(): boolean {
    return this.isSpread && this.currentStep === 0;
  }

  get leftPage(): { items: any[]; startIndex: number } | null {
    if (!this.isSpread || this.currentStep === 0) {
      return null;
    }
    const idx = this.currentStep * 2 - 1;
    return this.pages[idx] || null;
  }

  get rightPage(): { items: any[]; startIndex: number } | null {
    if (!this.isSpread) {
      return this.pages[this.currentStep] || null;
    }
    if (this.currentStep === 0) {
      return this.pages[0] || null;
    }
    const idx = this.currentStep * 2;
    return this.pages[idx] || null;
  }

  get leftPageNumber(): string {
    if (!this.isSpread || this.currentStep === 0) {
      return '';
    }
    return toMarathiNumber(this.currentStep * 2);
  }

  get rightPageNumber(): string {
    if (!this.isSpread) {
      return toMarathiNumber(this.currentStep + 1);
    }
    return toMarathiNumber(this.currentStep * 2 + 1);
  }

  get totalPagesLabel(): string {
    return toMarathiNumber(this.pages.length);
  }

  get totalVersesLabel(): string {
    return toMarathiNumber(this.items?.length || 0);
  }

  get progressLabel(): string {
    if (!this.pages.length) {
      return '';
    }
    if (!this.isSpread) {
      return `पृष्ठ ${toMarathiNumber(this.currentStep + 1)} / ${toMarathiNumber(this.pages.length)}`;
    }
    if (this.currentStep === 0) {
      return `पृष्ठ १ / ${toMarathiNumber(this.pages.length)}`;
    }
    const first = this.currentStep * 2;
    const second = Math.min(this.pages.length, first + 1);
    return first === second
      ? `पृष्ठ ${toMarathiNumber(first)} / ${toMarathiNumber(this.pages.length)}`
      : `पृष्ठ ${toMarathiNumber(first)}–${toMarathiNumber(second)} / ${toMarathiNumber(this.pages.length)}`;
  }

  get progressPercent(): number {
    if (this.totalSteps <= 1) {
      return 100;
    }
    return Math.round((this.currentStep / (this.totalSteps - 1)) * 100);
  }

  get canGoPrevPage(): boolean {
    return this.currentStep > 0;
  }

  get canGoNextPage(): boolean {
    return this.currentStep < this.totalSteps - 1;
  }

  get isCurrentBookmarked(): boolean {
    return this.savedBookmarkStep === this.currentStep;
  }

  get savedBookmarkLabel(): string {
    if (this.savedBookmarkStep === null) {
      return '';
    }
    const pageNum = this.isSpread
      ? this.savedBookmarkStep === 0
        ? 1
        : this.savedBookmarkStep * 2
      : this.savedBookmarkStep + 1;
    return toMarathiNumber(pageNum);
  }

  turnNext(): void {
    if (this.isFlipping) {
      return;
    }
    if (this.canGoNextPage) {
      this.animateTurn('next', this.currentStep + 1);
    } else if (this.hasNextChapter) {
      this.themeService.playPageTurnSound();
      this.nextChapter.emit();
    }
  }

  turnPrev(): void {
    if (this.isFlipping) {
      return;
    }
    if (this.canGoPrevPage) {
      this.animateTurn('prev', this.currentStep - 1);
    } else if (this.hasPrevChapter) {
      this.themeService.playPageTurnSound();
      this.prevChapter.emit();
    }
  }

  jumpToStep(step: number): void {
    const clamped = Math.max(0, Math.min(this.totalSteps - 1, Number(step)));
    if (clamped === this.currentStep || this.isFlipping) {
      return;
    }
    const dir = clamped > this.currentStep ? 'next' : 'prev';
    this.animateTurn(dir, clamped);
  }

  onScrubChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.jumpToStep(Number(input.value));
  }

  toggleBookmark(): void {
    if (!this.bookmarkKey) {
      return;
    }
    if (this.isCurrentBookmarked) {
      this.themeService.setBookmark(this.bookmarkKey, null);
      this.savedBookmarkStep = null;
      this.bookmarkToast.emit('बुकमार्क काढला');
    } else {
      this.themeService.setBookmark(this.bookmarkKey, this.currentStep);
      this.savedBookmarkStep = this.currentStep;
      this.bookmarkToast.emit(`${this.progressLabel} बुकमार्क केले 🔖`);
    }
  }

  jumpToBookmark(): void {
    if (this.savedBookmarkStep !== null) {
      this.jumpToStep(this.savedBookmarkStep);
    }
  }

  toggleSound(): void {
    this.themeService.togglePageSound();
  }

  onSwipeFeedback(feedback: SwipeFeedback): void {
    this.swipeState = feedback;
  }

  private animateTurn(direction: 'next' | 'prev', targetStep: number): void {
    this.themeService.playPageTurnSound();

    if (this.reducedMotion) {
      this.currentStep = targetStep;
      return;
    }

    this.flipDirection = direction;
    this.isFlipping = true;

    if (this.flipTimer) {
      clearTimeout(this.flipTimer);
    }

    // Swap page content right at the visual midpoint of the 3D turn
    this.flipTimer = setTimeout(() => {
      this.currentStep = targetStep;
      this.flipTimer = setTimeout(() => {
        this.isFlipping = false;
        this.flipDirection = null;
      }, 240);
    }, 220);
  }

  ngOnDestroy(): void {
    if (this.flipTimer) {
      clearTimeout(this.flipTimer);
    }
  }
}
