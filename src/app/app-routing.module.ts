import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { GitaAdhyayComponent } from './pages/gita-adhyay/gita-adhyay.component';
import { DnyaneshwariAdhyayComponent } from './pages/dnyaneshwari-adhyay/dnyaneshwari-adhyay.component';
import { ShlokComponent } from './pages/shlok/shlok.component';
import { OviComponent } from './pages/ovi/ovi.component';
import { ShriramcharitmanasKandComponent } from './pages/shriramcharitmanas-kand/shriramcharitmanas-kand.component';
import { SopanComponent } from './pages/sopan/sopan.component';
import { ChaupaiComponent } from './pages/chaupai/chaupai.component';

const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    data: {
      animation: 'home',
      pageTitle: 'विचार संतांचे | भगवद्गीता, ज्ञानेश्वरी आणि श्रीरामचरितमानस मराठीत वाचा',
      pageDescription: 'श्रीमद्भगवद्गीता (१८ अध्याय व मराठी अर्थ), संत ज्ञानेश्वर महाराजांची श्री ज्ञानेश्वरी (ओव्या व भावार्थ) आणि श्रीरामचरितमानस (७ काण्ड व चौपाया) ऑनलाइन मोफत वाचा.',
      pageKeywords: 'विचार संतांचे, मराठी संतसाहित्य, भगवद्गीता मराठी, ज्ञानेश्वरी मराठी, श्रीरामचरितमानस, Bhagavad Gita in Marathi, Dnyaneshwari in Marathi, Sant Dnyaneshwar, Ramcharitmanas Marathi',
      pageImage: 'assets/art/book-gita.jpg'
    }
  },
  {
    path: 'gita',
    component: GitaAdhyayComponent,
    data: {
      animation: 'gita',
      pageTitle: 'श्रीमद्भगवद्गीता मराठी (सर्व १८ अध्याय व अर्थ) | विचार संतांचे',
      pageDescription: 'श्रीमद्भगवद्गीतेचे सर्व १८ अध्याय (अर्जुनविषादयोग ते मोक्षसंन्यासयोग), संस्कृत श्लोक आणि सोप्या मराठी अर्थासह वाचा.',
      pageKeywords: 'श्रीमद्भगवद्गीता मराठी, भगवद्गीता १८ अध्याय, Bhagavad Gita Marathi Shlok Arth, गीता अध्याय, कर्मयोग, भक्तियोग',
      pageImage: 'assets/art/book-gita.jpg'
    }
  },
  {
    path: 'dnyaneshwari',
    component: DnyaneshwariAdhyayComponent,
    data: {
      animation: 'dnyaneshwari',
      pageTitle: 'श्री ज्ञानेश्वरी मराठी (सर्व १८ अध्याय व ओव्या अर्थ) | विचार संतांचे',
      pageDescription: 'संत श्री ज्ञानेश्वर महाराज रचित श्री ज्ञानेश्वरी (भावार्थदीपिका) मधील सर्व १८ अध्याय, मूळ ओव्या, संबंधित गीता श्लोक आणि सोपा मराठी भावार्थ वाचा.',
      pageKeywords: 'श्री ज्ञानेश्वरी मराठी, ज्ञानेश्वरी ओव्या अर्थ, भावार्थदीपिका, संत ज्ञानेश्वर महाराज, Dnyaneshwari in Marathi, Dnyaneshwari Ovi',
      pageImage: 'assets/art/book-dnyaneshwari.png'
    }
  },
  {
    path: 'gita/adhyay/:adhyay_no',
    component: ShlokComponent,
    data: {
      animation: 'shlok',
      pageTitle: 'भगवद्गीता श्लोक व मराठी अर्थ | विचार संतांचे',
      pageDescription: 'भगवद्गीतेतील अध्यायानुसार संस्कृत श्लोक आणि सोप्या मराठीतील आध्यात्मिक अर्थ वाचा.'
    }
  },
  {
    path: 'dnyaneshwari/adhyay/:adhyay_no',
    component: OviComponent,
    data: {
      animation: 'ovi',
      pageTitle: 'श्री ज्ञानेश्वरी ओव्या व भावार्थ | विचार संतांचे',
      pageDescription: 'संत ज्ञानेश्वर महाराजांच्या ज्ञानेश्वरीतील अध्यायानुसार ओव्या आणि मराठी भावार्थ वाचा.'
    }
  },
  {
    path: 'shriramcharitmanas',
    component: ShriramcharitmanasKandComponent,
    data: {
      animation: 'ramcharitmanas',
      pageTitle: 'श्रीरामचरितमानस मराठी (सात काण्ड व चौपाया) | विचार संतांचे',
      pageDescription: 'गोस्वामी तुलसीदास रचित श्रीरामचरितमानस मधील सात काण्ड — बालकाण्ड, अयोध्याकाण्ड, अरण्यकाण्ड, किष्किन्धाकाण्ड, सुन्दरकाण्ड, लंकाकाण्ड आणि उत्तरकाण्ड वाचा.',
      pageKeywords: 'श्रीरामचरितमानस, रामचरितमानस मराठी, सुन्दरकाण्ड, बालकाण्ड, तुलसीदास चौपाया, Shri Ramcharitmanas Marathi',
      pageImage: 'assets/art/book-ramcharitmanas.png'
    }
  },
  {
    path: 'shriramcharitmanas/kand/:kand_no',
    component: SopanComponent,
    data: {
      animation: 'sopan',
      pageTitle: 'श्रीरामचरितमानस काण्ड व सोपान | विचार संतांचे',
      pageDescription: 'श्रीरामचरितमानसातील काण्डनिहाय सोपान आणि प्रभू श्रीरामांची भक्तिमय कथा वाचा.'
    }
  },
  {
    path: 'shriramcharitmanas/kand/:kand_no/:sopan_no',
    component: ChaupaiComponent,
    data: {
      animation: 'chaupai',
      pageTitle: 'श्रीरामचरितमानस चौपाया व अर्थ | विचार संतांचे',
      pageDescription: 'श्रीरामचरितमानसातील सोपानानुसार चौपाया आणि भक्तिमय अर्थ वाचा.'
    }
  },
  {
    path: '**',
    redirectTo: ''
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {
    useHash: false,
    scrollPositionRestoration: 'top'
  })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
