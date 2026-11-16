import { Component } from '@angular/core';

interface Book {
  title: string;
  cover: string;
  description: string;
  url: string;
  number: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html'
})
export class HomeComponent {
  books: Book[] = [
    {
      title: 'भगवद्गीता',
      cover: 'assets/wallpaper.png',
      description: 'श्रीमद्भगवद्गीतेतील अध्याय आणि जीवनाला दिशा देणारे श्लोक.',
      url: '/gita',
      number: '०१'
    },
    {
      title: 'श्री ज्ञानेश्वरी',
      cover: 'assets/adhyay18.jpg',
      description: 'संत ज्ञानेश्वर महाराजांनी उलगडलेला गीतेचा भक्तिमय भावार्थ.',
      url: '/dnyaneshwari',
      number: '०२'
    },
    {
      title: 'श्रीरामचरितमानस',
      cover: 'assets/Ramcharitmanas.jpg',
      description: 'गोस्वामी तुलसीदासांच्या रामकथेमधील सात पवित्र काण्ड.',
      url: '/shriramcharitmanas',
      number: '०३'
    }
  ];
}
