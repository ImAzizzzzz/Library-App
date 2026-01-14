import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { BookServiceService, BookSection } from '../../services/book-service';
import { SearchBarComponent } from '../search-bar/search-bar';

@Component({
    selector: 'app-all-books',
    standalone: true,
    imports: [CommonModule, RouterModule, SearchBarComponent],
    templateUrl: './all-books.html',
    styleUrl: './all-books.css'
})
export class AllBooksComponent implements OnInit {
    bookSections: BookSection[] = [];
    selectedSection: BookSection | null = null;
    loading: boolean = true;
    filterSubject: string = '';

    // Dynamic search state
    searchResults: any[] = [];
    isSearching: boolean = false;
    searchQuery: string = '';

    constructor(
        private bookService: BookServiceService,
        private router: Router,
        private route: ActivatedRoute
    ) { }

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

        // Use title-specific search for more precise matches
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
        console.log('[AllBooks] onYearSearch:', year);
        if (!year) {
            this.onReset();
            return;
        }

        this.isSearching = true;
        this.loading = true;
        this.bookService.searchByYear(year).subscribe({
            next: (data) => {
                console.log('[AllBooks] searchByYear response docs:', (data && data.docs) ? data.docs.length : 'no docs', data);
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
        this.searchResults = [];
        this.isSearching = false;
        this.loadBooks();
    }
    ngOnInit(): void {
        this.route.queryParams.subscribe(params => {
            this.filterSubject = params['subject'] || '';
            this.loadBooks();
        });
    }

    loadBooks(): void {
        this.loading = true;
        this.bookService.getBookSections().subscribe({
            next: (sections) => {
                this.bookSections = sections.filter(s => s.books.length > 0);

                if (this.filterSubject) {
                    this.selectedSection = this.bookSections.find(s => s.subject === this.filterSubject) || null;
                }

                this.loading = false;
            },
            error: (error) => {
                console.error('Error loading books:', error);
                this.loading = false;
            }
        });
    }

    selectSection(section: BookSection): void {
        this.selectedSection = section;
        this.router.navigate([], {
            queryParams: { subject: section.subject },
            queryParamsHandling: 'merge'
        });
    }

    clearFilter(): void {
        this.selectedSection = null;
        this.router.navigate([], { queryParams: {} });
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
