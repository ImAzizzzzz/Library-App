import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BookServiceService } from '../../services/book-service';

@Component({
  selector: 'app-borrow',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './borrow.html',
  styleUrl: './borrow.css'
})
export class BorrowComponent implements OnInit {
  bookId: string = '';
  book: any = null;
  loading: boolean = true;
  success: boolean = false;

  name: string = '';
  email: string = '';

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
        console.error('Error loading book for borrow', err);
        this.loading = false;
      }
    });
  }

  submitBorrow() {
    // Simulate borrow request
    this.success = true;
  }

  goBack() {
    this.router.navigate(['/books']);
  }
}