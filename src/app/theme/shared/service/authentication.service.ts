import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {
  private apiUrl = 'http://localhost:3000/api/employees'; // Your API endpoint

  constructor(private http: HttpClient) {}

  // Method to make the login API call
  login(username: string, password: string, role: string): Observable<any> {
    const body = {
      username: username,
      password: password,
      role: role
    };

    // Sending POST request with body
    return this.http.post<any>(this.apiUrl + '/sign_in', body).pipe(
      catchError(this.handleError) // Handle error if any
    );
  }

  signUp(data): Observable<any> {
    const body = {
      username: data.username,
      password: data.password,
      role: data.role,
      caterername: data?.caterername,
      address: data?.address
    };

    // Sending POST request with body
    return this.http.post<any>(this.apiUrl + '/sign_up', body).pipe(
      catchError(this.handleError) // Handle error if any
    );
  }

  // Optional: Error handler
  private handleError(error: any): Observable<never> {
    console.error('Error occurred:', error);
    throw error;
  }
}
