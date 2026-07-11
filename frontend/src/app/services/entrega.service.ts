import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EntregaRequest } from '../models/EntregaRequest';

@Injectable({
  providedIn: 'root'
})
export class EntregaService {

  private apiUrl = 'http://localhost:8080/api/entregas';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  crear(entrega: EntregaRequest): Observable<any> {
    return this.http.post<any>(this.apiUrl, entrega, { headers: this.getHeaders() });
  }
}