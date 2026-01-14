import { Component, EventEmitter, Output, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css'
})
export class SearchBarComponent implements OnInit, OnDestroy {
  searchTitle: string = '';
  searchYear: number | null = null;

  private searchSubject = new Subject<string>();
  private yearSubject = new Subject<number | null>();
  private subscription: Subscription | null = null;

  @Output('title-search') titleSearch = new EventEmitter<string>();
  @Output('dynamic-search') dynamicSearch = new EventEmitter<string>();
  @Output('year-search') yearSearch = new EventEmitter<number>();
  @Output('reset-search') resetSearch = new EventEmitter<void>();

  ngOnInit() {
    // Set up debounced dynamic search
    this.subscription = new Subscription();

    // text search subscription
    this.subscription.add(
      this.searchSubject.pipe(
        debounceTime(400),
        distinctUntilChanged()
      ).subscribe(query => {
        this.dynamicSearch.emit(query);
      })
    );

    // year search subscription (debounced)
    this.subscription.add(
      this.yearSubject.pipe(
        debounceTime(400),
        distinctUntilChanged()
      ).subscribe(year => {
        console.log('[SearchBar] yearSubject emitted:', year);
        // Only trigger for sensible year values (4-digit year) to avoid noisy/empty results
        if (year && year >= 1000) {
          this.yearSearch.emit(year);
        } else if (year && year > 0 && year < 1000) {
          // For short numbers (e.g., '20'), we still try a broader search via resetSearch -> container can decide
          console.log('[SearchBar] Year is too short for precise lookup:', year);
          this.yearSearch.emit(year);
        } else {
          // if cleared or invalid, emit a reset so container can show default sections
          this.resetSearch.emit();
        }
      })
    );
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  onSearchInput() {
    // Emit for dynamic search as user types
    this.searchSubject.next(this.searchTitle);
  }

  onYearInput() {
    // Called on input for year field to enable dynamic filtering
    if (this.searchYear === null || this.searchYear === undefined) {
      console.log('[SearchBar] onYearInput: cleared');
      this.yearSubject.next(null);
      return;
    }

    // Ensure numeric
    const yearNum = Number(this.searchYear);
    console.log('[SearchBar] onYearInput raw:', this.searchYear, '=>', yearNum);
    if (!isNaN(yearNum)) {
      this.yearSubject.next(yearNum);
    }
  }

  onSearchByTitle() {
    if (this.searchTitle.trim()) {
      this.titleSearch.emit(this.searchTitle);
    }
  }

  onSearchByYear() {
    if (this.searchYear) {
      this.yearSearch.emit(this.searchYear);
    }
  }

  onReset() {
    this.searchTitle = '';
    this.searchYear = null;
    this.resetSearch.emit();
  }
}