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
      pageTitle: 'विचार संतांचे | मराठी संतसाहित्य आणि आध्यात्मिक ग्रंथ',
      pageDescription: 'भगवद्गीता, ज्ञानेश्वरी आणि श्रीरामचरितमानस यांचा मराठी डिजिटल ग्रंथसंग्रह.'
    }
  },
  {
    path: 'gita',
    component: GitaAdhyayComponent,
    data: {
      pageTitle: 'भगवद्गीता मराठी | विचार संतांचे',
      pageDescription: 'भगवद्गीतेचे अध्याय, श्लोक आणि जीवनाला दिशा देणारे आध्यात्मिक विचार मराठीत वाचा.'
    }
  },
  {
    path: 'dnyaneshwari',
    component: DnyaneshwariAdhyayComponent,
    data: {
      pageTitle: 'ज्ञानेश्वरी मराठी | विचार संतांचे',
      pageDescription: 'संत ज्ञानेश्वर महाराजांची ज्ञानेश्वरी आणि गीतेचा भक्तिमय मराठी भावार्थ वाचा.'
    }
  },
  {
    path: 'gita/adhyay/:adhyay_no',
    component: ShlokComponent,
    data: {
      pageTitle: 'भगवद्गीता श्लोक व अर्थ | विचार संतांचे',
      pageDescription: 'भगवद्गीतेतील अध्यायानुसार श्लोक आणि मराठीतील आध्यात्मिक विचार वाचा.'
    }
  },
  {
    path: 'dnyaneshwari/adhyay/:adhyay_no',
    component: OviComponent,
    data: {
      pageTitle: 'ज्ञानेश्वरी ओव्या | विचार संतांचे',
      pageDescription: 'ज्ञानेश्वरीच्या अध्यायांतील ओव्या आणि संत ज्ञानेश्वरांचा आध्यात्मिक भावार्थ वाचा.'
    }
  },
  {
    path: 'shriramcharitmanas',
    component: ShriramcharitmanasKandComponent,
    data: {
      pageTitle: 'श्रीरामचरितमानस | विचार संतांचे',
      pageDescription: 'श्रीरामचरितमानसातील सात काण्ड आणि प्रभू श्रीरामांची भक्तिमय कथा वाचा.'
    }
  },
  {
    path: 'shriramcharitmanas/kand/:kand_no',
    component: SopanComponent,
    data: {
      pageTitle: 'रामचरितमानस काण्ड | विचार संतांचे',
      pageDescription: 'श्रीरामचरितमानसातील काण्डनिहाय सोपान आणि रामकथा वाचा.'
    }
  },
  {
    path: 'shriramcharitmanas/kand/:kand_no/:sopan_no',
    component: ChaupaiComponent,
    data: {
      pageTitle: 'रामचरितमानस चौपाया | विचार संतांचे',
      pageDescription: 'श्रीरामचरितमानसातील सोपानानुसार चौपाया आणि भक्तिमय अर्थ वाचा.'
    }
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: true })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
