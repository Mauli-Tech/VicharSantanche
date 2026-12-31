import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HeaderComponent } from './components/header/header.component';
import { HomeComponent } from './pages/home/home.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FooterComponent } from './components/footer/footer.component';
import { GitaAdhyayComponent } from './pages/gita-adhyay/gita-adhyay.component';
import { DnyaneshwariAdhyayComponent } from './pages/dnyaneshwari-adhyay/dnyaneshwari-adhyay.component';
import { OviComponent } from './pages/ovi/ovi.component';
import { ShlokComponent } from './pages/shlok/shlok.component';
import { ShriramcharitmanasKandComponent } from './pages/shriramcharitmanas-kand/shriramcharitmanas-kand.component';
import { SopanComponent } from './pages/sopan/sopan.component';
import { ChaupaiComponent } from './pages/chaupai/chaupai.component';
import { Tilt3dDirective } from './shared/directives/tilt-3d.directive';
import { RevealOnScrollDirective } from './shared/directives/reveal-on-scroll.directive';
import { MagneticDirective } from './shared/directives/magnetic.directive';
import { SwipeNavDirective } from './shared/directives/swipe-nav.directive';
import { SacredCanvasComponent } from './shared/components/sacred-canvas/sacred-canvas.component';
import { ReadingControlsComponent } from './shared/components/reading-controls/reading-controls.component';
import { ReaderToolbarComponent } from './shared/components/reader-toolbar/reader-toolbar.component';
import { BookReaderComponent } from './shared/components/book-reader/book-reader.component';
import { SearchModalComponent } from './shared/components/search-modal/search-modal.component';

@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    HomeComponent,
    FooterComponent,
    GitaAdhyayComponent,
    DnyaneshwariAdhyayComponent,
    OviComponent,
    ShlokComponent,
    ShriramcharitmanasKandComponent,
    SopanComponent,
    ChaupaiComponent,
    Tilt3dDirective,
    RevealOnScrollDirective,
    MagneticDirective,
    SwipeNavDirective,
    SacredCanvasComponent,
    ReadingControlsComponent,
    ReaderToolbarComponent,
    BookReaderComponent,
    SearchModalComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
