import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { BookServiceService } from '../../services/book-service';

@Component({
  selector: 'app-buy',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './buy.html',
  styleUrl: './buy.css'
})
export class BuyComponent implements OnInit {
  bookId: string = '';
  book: any = null;
  loading: boolean = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bookService: BookServiceService
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.bookId = params['id'];
      if (this.bookId) {
        this.loadBook();
      } else {
        this.loading = false;
      }
    });
  }

  loadBook() {
    this.loading = true;
    this.bookService.getBookById(this.bookId).subscribe({
      next: (data) => {
        this.book = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading book for buy', err);
        this.loading = false;
      }
    });
  }

  goToStore() {
    // Placeholder: open Open Library page or external store. If ISBN/identifiers exist, use them.
    const url = `https://openlibrary.org/search?q=${encodeURIComponent(this.book?.title || '')}`;
    window.open(url, '_blank');
  }

  goBack() {
    this.router.navigate(['/books']);
  }
}