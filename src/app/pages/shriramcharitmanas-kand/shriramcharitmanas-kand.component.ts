import { Component, OnInit } from '@angular/core';
import { DataService, KandItem } from 'src/app/services/data.service';
import { SearchStateService } from 'src/app/services/search-state.service';
import { SeoService } from 'src/app/services/seo.service';

@Component({
  selector: 'app-shriramcharitmanas-kand',
  templateUrl: './shriramcharitmanas-kand.component.html',
  styleUrls: ['./shriramcharitmanas-kand.component.scss']
})
export class ShriramcharitmanasKandComponent implements OnInit {
  readonly kands: KandItem[];
  public searchQuery = '';

  constructor(
    private dataService: DataService,
    private seoService: SeoService,
    private searchState: SearchStateService
  ) {
    this.kands = dataService.kandList;
  }

  ngOnInit(): void {
    this.seoService.update({
      title: 'श्रीरामचरितमानस मराठी (सात काण्ड, सोपान व चौपाया) | विचार संतांचे',
      description: 'गोस्वामी तुलसीदास रचित श्रीरामचरितमानस मधील सात काण्ड — बालकाण्ड, अयोध्याकाण्ड, अरण्यकाण्ड, किष्किन्धाकाण्ड, सुन्दरकाण्ड, लंकाकाण्ड आणि उत्तरकाण्ड सोप्या मराठी अर्थासह वाचा.',
      path: '/shriramcharitmanas',
      keywords: 'श्रीरामचरितमानस मराठी, रामचरितमानस सात काण्ड, सुन्दरकाण्ड मराठी, बालकाण्ड, गोस्वामी तुलसीदास, Shri Ramcharitmanas Marathi Chaupai',
      image: 'assets/Ramcharitmanas.jpg',
      type: 'book',
      breadcrumbs: [
        { name: 'मुख्यपृष्ठ', path: '/' },
        { name: 'श्रीरामचरितमानस', path: '/shriramcharitmanas' }
      ],
      structuredData: {
        '@type': 'Book',
        name: 'श्रीरामचरितमानस',
        alternateName: 'Shri Ramcharitmanas in Marathi',
        author: {
          '@type': 'Person',
          name: 'गोस्वामी तुलसीदास'
        },
        description: 'प्रभू श्रीरामांच्या जीवनकथेचे वर्णन करणारे सात पवित्र काण्ड, सोपान आणि चौपाया.'
      }
    });
  }

  get filteredKands(): KandItem[] {
    return this.kands.filter((k) => this.dataService.matchesKand(k, this.searchQuery));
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
}
