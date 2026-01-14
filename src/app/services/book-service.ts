import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError, switchMap, tap } from 'rxjs/operators';

export interface BookSection {
  title: string;
  subject: string;
  books: any[];
}

@Injectable({
  providedIn: 'root'
})
export class BookServiceService {
  private baseUrl = 'https://openlibrary.org';

  // Predefined subjects for sections
  private subjects = [
    { title: 'Fiction', subject: 'fiction' },
    { title: 'Science Fiction', subject: 'science_fiction' },
    { title: 'Mystery', subject: 'mystery' },
    { title: 'Romance', subject: 'romance' },
    { title: 'History', subject: 'history' },
    { title: 'Science', subject: 'science' },
    { title: 'Programming', subject: 'programming' },
    { title: 'Fantasy', subject: 'fantasy' }
  ];

  constructor(private http: HttpClient) { }

  // Get books from a single subject
  getBooks(): Observable<any> {
    return this.http.get(`${this.baseUrl}/subjects/fiction.json?limit=20`);
  }

  // Get books by subject
  getBooksBySubject(subject: string, limit: number = 12): Observable<any> {
    return this.http.get(`${this.baseUrl}/subjects/${subject}.json?limit=${limit}`);
  }

  // Get books organized by sections (multiple subjects)
  getBookSections(): Observable<BookSection[]> {
    const requests = this.subjects.map(s =>
      this.getBooksBySubject(s.subject, 8).pipe(
        map(data => ({
          title: s.title,
          subject: s.subject,
          books: data.works || []
        })),
        catchError(() => of({ title: s.title, subject: s.subject, books: [] }))
      )
    );
    return forkJoin(requests);
  }

  // Get all subjects info
  getSubjects() {
    return this.subjects;
  }

  // Get book by ID with additional author info
  getBookById(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/works/${id}.json`).pipe(
      switchMap((book: any) => {
        // If book has authors, fetch author details
        if (book.authors && book.authors.length > 0) {
          const authorRequests = book.authors.slice(0, 3).map((a: any) => {
            const authorKey = a.author?.key || a.key;
            if (authorKey) {
              return this.http.get(`${this.baseUrl}${authorKey}.json`).pipe(
                catchError(() => of({ name: 'Unknown Author' }))
              );
            }
            return of({ name: 'Unknown Author' });
          });

          return forkJoin(authorRequests).pipe(
            map((authors: any) => ({
              ...book,
              authorDetails: authors as any[]
            })),
            catchError(() => of(book))
          );
        }
        return of(book);
      }),
      catchError((err) => {
        console.error('Error fetching book:', err);
        throw err;
      })
    );
  }

  // Get author by key
  getAuthor(authorKey: string): Observable<any> {
    return this.http.get(`${this.baseUrl}${authorKey}.json`);
  }

  searchByTitle(title: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/search.json?title=${encodeURIComponent(title)}&limit=50`);
  }

  searchByYear(year: number): Observable<any> {
    console.log('[BookService] searchByYear called with:', year);

    if (!year || isNaN(year)) {
      return of({ docs: [] });
    }

    const yearStr = String(year);

    // If user typed fewer than 4 digits, treat it as a prefix and search for a range
    if (yearStr.length < 4) {
      const len = yearStr.length;
      const multiplier = Math.pow(10, 4 - len);
      const min = year * multiplier;
      const max = (year + 1) * multiplier - 1;
      const rangeQuery = `first_publish_year:[${min} TO ${max}]`;
      console.log('[BookService] searching by year range:', min, max, rangeQuery);

      // Use range query in q param (OpenLibrary accepts Lucene-like range queries)
      return this.http.get(`${this.baseUrl}/search.json?q=${encodeURIComponent(rangeQuery)}&limit=50`).pipe(
        tap((res: any) => console.log('[BookService] range search response:', res && res.docs ? res.docs.length : 'no docs')),
        switchMap((res: any) => {
          if (res && res.docs && res.docs.length > 0) {
            return of(res);
          }
          // fallback to broader numeric search if no results (e.g., some records may not have first_publish_year)
          console.log('[BookService] range search empty, falling back to q=', year);
          return this.http.get(`${this.baseUrl}/search.json?q=${encodeURIComponent(String(year))}&limit=50`);
        }),
        tap((res: any) => console.log('[BookService] final year search response:', res && res.docs ? res.docs.length : 'no docs', res)),
        catchError((e) => {
          console.error('[BookService] searchByYear error', e);
          return of({ docs: [] });
        })
      );
    }

    // 4-digit year — search exact first_publish_year then fallback to broader q search
    return this.http.get(`${this.baseUrl}/search.json?first_publish_year=${year}&limit=50`).pipe(
      tap((res: any) => console.log('[BookService] initial year search response:', res && res.docs ? res.docs.length : 'no docs')),
      switchMap((res: any) => {
        if (res && res.docs && res.docs.length > 0) {
          return of(res);
        }
        console.log('[BookService] falling back to q=', year);
        return this.http.get(`${this.baseUrl}/search.json?q=${encodeURIComponent(String(year))}&limit=50`);
      }),
      tap((res: any) => console.log('[BookService] final year search response:', res && res.docs ? res.docs.length : 'no docs', res)),
      catchError((e) => {
        console.error('[BookService] searchByYear error', e);
        return of({ docs: [] });
      })
    );
  }

  // Dynamic search as you type
  searchBooks(query: string): Observable<any> {
    if (!query || query.length < 2) {
      return of({ docs: [] });
    }
    return this.http.get(`${this.baseUrl}/search.json?q=${encodeURIComponent(query)}&limit=30`);
  }
}