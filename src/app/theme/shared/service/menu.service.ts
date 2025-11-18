import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private apiUrl = 'http://localhost:3000/api/employees'; // Your API endpoint

  constructor(private http: HttpClient) {}

  // Method to make the login API call
  getMenu(): Observable<any> {
    // Sending POST request with body
    return this.http.get<any>(this.apiUrl + '/menu/all').pipe(
      catchError(this.handleError) // Handle error if any
    );
  }

  getCatereMenu(obj): Observable<any> {
    // Sending POST request with body
    return this.http.post<any>(this.apiUrl + '/caterer/all', obj).pipe(
      catchError(this.handleError) // Handle error if any
    );
  }

  getMaineMenu(): Observable<any> {
    // Sending POST request with body
    return this.http.get<any>(this.apiUrl + '/menu/main').pipe(
      catchError(this.handleError) // Handle error if any
    );
  }

  itemSave(obj): Observable<any> {
    // Sending POST request with body
    return this.http.post<any>(this.apiUrl + '/item', obj).pipe(
      catchError(this.handleError) // Handle error if any
    );
  }

  saveCatererMenu(menu: any): Observable<any> {
    // Sending POST request with the caterer object as body
    return this.http.post<any>(this.apiUrl + '/caterer', menu).pipe(
      catchError(this.handleError) // Handle error if any
    );
  }

  fileUpload(formData: any): Observable<any> {
    return this.http.post<{ filePath: string }>(this.apiUrl + '/upload', formData).pipe(
      catchError(this.handleError) // Handle error if any
    );
  }

  // Optional: Error handler
  private handleError(error: any): Observable<never> {
    console.error('Error occurred:', error);
    throw error;
  }

  timpstampAdd(obj): Observable<any> {
    // Sending POST request with body
    return this.http.post<any>(this.apiUrl + '/timestamp/add', obj).pipe(
      catchError(this.handleError) // Handle error if any
    );
  }
}
