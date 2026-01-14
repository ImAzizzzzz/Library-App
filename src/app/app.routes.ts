import { Routes } from '@angular/router';
import { BookListComponent } from './components/book-list/book-list';
import { BookDetailsComponent } from './components/book-details/book-details';
import { AllBooksComponent } from './components/all-books/all-books';
import { BorrowComponent } from './components/borrow/borrow';
import { BuyComponent } from './components/buy/buy';

export const routes: Routes = [
  { path: '', component: BookListComponent },
  { path: 'books', component: AllBooksComponent },
  { path: 'book/:id', component: BookDetailsComponent },
  { path: 'borrow/:id', component: BorrowComponent },
  { path: 'buy/:id', component: BuyComponent },
  { path: '**', redirectTo: '' }
];