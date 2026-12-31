import { Component } from '@angular/core';
import { SearchStateService } from 'src/app/services/search-state.service';

interface Book {
  title: string;
  cover: string;
  description: string;
  url: string;
  number: string;
  meta: string;
}

interface ReflectionQuote {
  text: string;
  author: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html'
})
export class HomeComponent {
  books: Book[] = [
    {
      title: 'भगवद्गीता',
      cover: 'assets/art/book-gita.jpg',
      description: 'श्रीमद्भगवद्गीतेतील अध्याय आणि जीवनाला दिशा देणारे श्लोक.',
      url: '/gita',
      number: '०१',
      meta: '१८ अध्याय • श्लोक व अर्थ'
    },
    {
      title: 'श्री ज्ञानेश्वरी',
      cover: 'assets/art/book-dnyaneshwari.png',
      description: 'संत ज्ञानेश्वर महाराजांनी उलगडलेला गीतेचा भक्तिमय भावार्थ.',
      url: '/dnyaneshwari',
      number: '०२',
      meta: '१८ अध्याय • ओव्या व भावार्थ'
    },
    {
      title: 'श्रीरामचरितमानस',
      cover: 'assets/art/book-ramcharitmanas.png',
      description: 'गोस्वामी तुलसीदासांच्या रामकथेमधील सात पवित्र काण्ड.',
      url: '/shriramcharitmanas',
      number: '०३',
      meta: '७ काण्ड • सोपान व चौपाया'
    }
  ];

  quotes: ReflectionQuote[] = [
    {
      text: '“विचार मनात रुजले, की जीवनाचा मार्ग उजळतो.”',
      author: 'संतवाङ्मयातून प्रेरणा घेऊया'
    },
    {
      text: '“आता विश्वात्मकें देवें । येणे वाग्यज्ञें तोषावें ॥”',
      author: 'संत श्री ज्ञानेश्वर महाराज • पसायदान'
    },
    {
      text: '“जे का रंजले गांजले । त्यासी म्हणे जो आपुले ॥ तोचि साधू ओळखावा । देव तेथेंचि जाणावा ॥”',
      author: 'संत श्री तुकाराम महाराज'
    },
    {
      text: '“कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।”',
      author: 'श्रीमद्भगवद्गीता • अध्याय २'
    }
  ];

  activeQuoteIndex = 0;
  isQuoteTransitioning = false;

  constructor(private searchState: SearchStateService) {}

  openGlobalSearch(query = ''): void {
    this.searchState.open('all', query);
  }

  get activeQuote(): ReflectionQuote {
    return this.quotes[this.activeQuoteIndex];
  }

  scrollToGrantha(event: Event): void {
    event.preventDefault();
    const target = document.getElementById('grantha');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  nextQuote(): void {
    this.switchQuote((this.activeQuoteIndex + 1) % this.quotes.length);
  }

  prevQuote(): void {
    this.switchQuote((this.activeQuoteIndex - 1 + this.quotes.length) % this.quotes.length);
  }

  selectQuote(index: number): void {
    if (index !== this.activeQuoteIndex) {
      this.switchQuote(index);
    }
  }

  private switchQuote(nextIndex: number): void {
    this.isQuoteTransitioning = true;
    setTimeout(() => {
      this.activeQuoteIndex = nextIndex;
      this.isQuoteTransitioning = false;
    }, 170);
  }
}
