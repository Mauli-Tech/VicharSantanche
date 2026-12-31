import { Component, OnInit } from '@angular/core';
import { ChapterItem, DataService } from 'src/app/services/data.service';
import { SearchStateService } from 'src/app/services/search-state.service';
import { SeoService } from 'src/app/services/seo.service';

@Component({
  selector: 'app-gita-adhyay',
  templateUrl: './gita-adhyay.component.html',
  styleUrls: ['./gita-adhyay.component.scss']
})
export class GitaAdhyayComponent implements OnInit {
  readonly chapters: ChapterItem[];
  public searchQuery = '';

  constructor(
    private dataService: DataService,
    private seoService: SeoService,
    private searchState: SearchStateService
  ) {
    this.chapters = dataService.adhyayList;
  }

  ngOnInit(): void {
    this.seoService.update({
      title: 'श्रीमद्भगवद्गीता मराठी (सर्व १८ अध्याय व अर्थ) | विचार संतांचे',
      description: 'श्रीमद्भगवद्गीतेचे सर्व १८ अध्याय — अर्जुनविषादयोग, सांख्ययोग, कर्मयोग, भक्तियोग ते मोक्षसंन्यासयोग संस्कृत श्लोक आणि सोप्या मराठी अर्थासह वाचा.',
      path: '/gita',
      keywords: 'श्रीमद्भगवद्गीता मराठी, भगवद्गीता १८ अध्याय, Bhagavad Gita Marathi Shlok Arth, गीता श्लोक अर्थ, कर्मयोग, भक्तियोग, सांख्ययोग',
      image: 'assets/art/book-gita.jpg',
      type: 'book',
      breadcrumbs: [
        { name: 'मुख्यपृष्ठ', path: '/' },
        { name: 'श्रीमद्भगवद्गीता', path: '/gita' }
      ],
      structuredData: {
        '@type': 'Book',
        name: 'श्रीमद्भगवद्गीता (मराठी अर्थ)',
        alternateName: 'Bhagavad Gita in Marathi',
        numberOfPages: 18,
        description: 'महाभारतातील श्रीकृष्ण-अर्जुन संवादावर आधारित श्रीमद्भगवद्गीतेचे १८ अध्याय आणि मराठी अर्थ.'
      }
    });
  }

  get filteredChapters(): ChapterItem[] {
    return this.chapters.filter((ch) => this.dataService.matchesChapter(ch, this.searchQuery));
  }

  onSearchInput(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
  }

  clearSearch(): void {
    this.searchQuery = '';
  }

  searchInGitaVerses(): void {
    this.searchState.open('gita', this.searchQuery.trim());
  }
}
