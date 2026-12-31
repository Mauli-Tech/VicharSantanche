import { Component, OnInit } from '@angular/core';
import { ChapterItem, DataService } from 'src/app/services/data.service';
import { SearchStateService } from 'src/app/services/search-state.service';
import { SeoService } from 'src/app/services/seo.service';

@Component({
  selector: 'app-dnyaneshwari-adhyay',
  templateUrl: './dnyaneshwari-adhyay.component.html',
  styleUrls: ['./dnyaneshwari-adhyay.component.scss']
})
export class DnyaneshwariAdhyayComponent implements OnInit {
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
      title: 'श्री ज्ञानेश्वरी मराठी (सर्व १८ अध्याय, ओव्या व भावार्थ) | विचार संतांचे',
      description: 'संत श्री ज्ञानेश्वर महाराज रचित श्री ज्ञानेश्वरी (भावार्थदीपिका) मधील सर्व १८ अध्याय, मूळ मराठी ओव्या, संबंधित गीता श्लोक आणि सोपा अर्थ ऑनलाइन वाचा.',
      path: '/dnyaneshwari',
      keywords: 'श्री ज्ञानेश्वरी मराठी, ज्ञानेश्वरी ओव्या अर्थ, भावार्थदीपिका, संत ज्ञानेश्वर महाराज, Dnyaneshwari in Marathi, Dnyaneshwari 18 Adhyay, पसायदान',
      image: 'assets/mauli.jpg',
      type: 'book',
      breadcrumbs: [
        { name: 'मुख्यपृष्ठ', path: '/' },
        { name: 'श्री ज्ञानेश्वरी', path: '/dnyaneshwari' }
      ],
      structuredData: {
        '@type': 'Book',
        name: 'श्री ज्ञानेश्वरी (भावार्थदीपिका)',
        alternateName: 'Dnyaneshwari in Marathi',
        author: {
          '@type': 'Person',
          name: 'संत श्री ज्ञानेश्वर महाराज'
        },
        numberOfPages: 18,
        description: 'संत ज्ञानेश्वर महाराजांनी मराठीत रचलेला श्रीमद्भगवद्गीतेवरील भक्तिमय आणि तत्त्वज्ञानपूर्ण टीकाग्रंथ.'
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

  searchInDnyaneshwariOvis(): void {
    this.searchState.open('dnyaneshwari', this.searchQuery.trim());
  }
}
