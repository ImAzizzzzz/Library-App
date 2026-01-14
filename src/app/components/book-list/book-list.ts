import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { BookServiceService, BookSection } from '../../services/book-service';
import { SearchBarComponent } from '../search-bar/search-bar';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, RouterModule, SearchBarComponent],
  templateUrl: './book-list.html',
  styleUrl: './book-list.css'
})
export class BookListComponent implements OnInit {
  bookSections: BookSection[] = [];
  searchResults: any[] = [];
  isSearching: boolean = false;
  loading: boolean = false;
  searchQuery: string = '';

  constructor(
    private bookService: BookServiceService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadBookSections();
  }

  loadBookSections(): void {
    this.loading = true;
    this.isSearching = false;
    this.searchQuery = '';
    this.bookService.getBookSections().subscribe({
      next: (sections) => {
        this.bookSections = sections.filter(s => s.books.length > 0);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading book sections:', error);
        this.loading = false;
      }
    });
  }

  // Dynamic search as user types
  onDynamicSearch(query: string): void {
    if (!query || query.length < 2) {
      this.isSearching = false;
      this.searchResults = [];
      return;
    }

    this.searchQuery = query;
    this.isSearching = true;
    this.loading = true;

    // Use title-specific search for more accurate matches
    this.bookService.searchByTitle(query).subscribe({
      next: (data) => {
        this.searchResults = data.docs || [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Error searching by title:', error);
        this.loading = false;
      }
    });
  }

  onTitleSearch(title: string): void {
    this.searchQuery = title;
    this.isSearching = true;
    this.loading = true;
    this.bookService.searchByTitle(title).subscribe({
      next: (data) => {
        this.searchResults = data.docs || [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Error searching by title:', error);
        this.loading = false;
      }
    });
  }

  onYearSearch(year: number | null | undefined): void {
    console.log('[BookList] onYearSearch:', year);
    if (!year) {
      // treat as cleared filter
      this.onReset();
      return;
    }

    this.isSearching = true;
    this.loading = true;
    this.bookService.searchByYear(year).subscribe({
      next: (data) => {
        console.log('[BookList] searchByYear response docs:', (data && data.docs) ? data.docs.length : 'no docs', data);
        this.searchResults = data.docs || [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Error searching by year:', error);
        this.loading = false;
      }
    });
  }

  onReset(): void {
    this.loadBookSections();
  }

  getCoverImage(coverId: number): string {
    return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`;
  }

  viewBookDetails(book: any): void {
    const bookId = book.key.replace('/works/', '');
    this.router.navigate(['/book', bookId]);
  }

  onBorrow(event: Event, book: any): void {
    event.stopPropagation();
    const bookId = (book.key || '').replace('/works/', '');
    if (bookId) {
      this.router.navigate(['/borrow', bookId]);
    } else {
      alert(`Borrowing "${book.title}" - This feature will be available soon!`);
    }
  }

  onPurchase(event: Event, book: any): void {
    event.stopPropagation();
    const bookId = (book.key || '').replace('/works/', '');
    if (bookId) {
      this.router.navigate(['/buy', bookId]);
    } else {
      alert(`Purchasing "${book.title}" - Redirecting to store...`);
    }
  }
}