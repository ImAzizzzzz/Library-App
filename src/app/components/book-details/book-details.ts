import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { BookServiceService } from '../../services/book-service';

@Component({
  selector: 'app-book-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './book-details.html',
  styleUrl: './book-details.css'
})
export class BookDetailsComponent implements OnInit {
  book: any = null;
  bookId: string = '';
  loading: boolean = true;
  error: boolean = false;
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bookService: BookServiceService
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.bookId = params['id'];
      console.log('Book ID from route:', this.bookId);
      if (this.bookId) {
        this.loadBookDetails();
      } else {
        this.error = true;
        this.errorMessage = 'No book ID provided';
        this.loading = false;
      }
    });
  }

  loadBookDetails(): void {
    this.loading = true;
    this.error = false;
    this.errorMessage = '';

    console.log('Fetching book with ID:', this.bookId);

    this.bookService.getBookById(this.bookId).subscribe({
      next: (data) => {
        console.log('Full API Response:', JSON.stringify(data, null, 2));

        if (data && (data.title || data.key)) {
          this.book = data;
          console.log('Book title:', this.book.title);
          console.log('Book description:', this.book.description);
          console.log('Book covers:', this.book.covers);
        } else {
          console.log('API returned empty or invalid data');
          this.error = true;
          this.errorMessage = 'Book data is empty';
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading book details:', err);
        this.error = true;
        this.errorMessage = err.message || 'Failed to load book';
        this.loading = false;
      }
    });
  }

  getCoverImage(): string {
    if (this.book?.covers && this.book.covers.length > 0) {
      return `https://covers.openlibrary.org/b/id/${this.book.covers[0]}-L.jpg`;
    }
    return '';
  }

  getTitle(): string {
    return this.book?.title || 'Untitled Book';
  }

  getDescription(): string {
    if (!this.book) return 'No description available.';

    if (typeof this.book.description === 'string') {
      return this.book.description;
    } else if (this.book.description?.value) {
      return this.book.description.value;
    }

    // If no description, show some info about the book
    let info = 'No description available for this book.';
    if (this.book.subjects && this.book.subjects.length > 0) {
      info += ` This book covers topics including: ${this.book.subjects.slice(0, 3).join(', ')}.`;
    }
    return info;
  }

  getSubjects(): string[] {
    if (this.book?.subjects && Array.isArray(this.book.subjects)) {
      return this.book.subjects.slice(0, 8);
    }
    return [];
  }

  getAuthors(): string[] {
    // First try authorDetails (fetched from API)
    if (this.book?.authorDetails && Array.isArray(this.book.authorDetails)) {
      const names = this.book.authorDetails
        .filter((a: any) => a && a.name)
        .map((a: any) => a.name);
      if (names.length > 0) return names;
    }

    // Fallback to authors array
    if (this.book?.authors && Array.isArray(this.book.authors)) {
      return this.book.authors.map((a: any) => {
        if (typeof a === 'string') return a;
        if (a.name) return a.name;
        // Get author key for display
        if (a.author?.key) {
          return 'Author';
        }
        return 'Unknown Author';
      });
    }
    return [];
  }

  getFirstPublishYear(): string {
    if (this.book?.first_publish_date) {
      return this.book.first_publish_date;
    }
    if (this.book?.created?.value) {
      try {
        const date = new Date(this.book.created.value);
        return date.getFullYear().toString();
      } catch {
        return '';
      }
    }
    return '';
  }

  hasContent(): boolean {
    return this.book && (
      this.book.title ||
      this.book.description ||
      (this.book.subjects && this.book.subjects.length > 0) ||
      (this.book.covers && this.book.covers.length > 0)
    );
  }

  onBorrow(): void {
    const bookId = (this.book?.key || this.bookId || '').replace('/works/', '');
    if (bookId) {
      this.router.navigate(['/borrow', bookId]);
    } else {
      alert(`Borrowing "${this.getTitle()}" - This feature will be available soon!`);
    }
  }

  onPurchase(): void {
    const bookId = (this.book?.key || this.bookId || '').replace('/works/', '');
    if (bookId) {
      this.router.navigate(['/buy', bookId]);
    } else {
      // Fallback: open search page for the book title
      const url = `https://openlibrary.org/search?q=${encodeURIComponent(this.book?.title || '')}`;
      window.open(url, '_blank');
    }
  }

  goBack(): void {
    this.router.navigate(['/']);
  }
}