import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DevolucionRequest } from '../models/DevolucionRequest';

@Injectable({
  providedIn: 'root'
})
export class DevolucionService {

  private apiUrl = 'http://localhost:8080/api/devoluciones';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  crear(devolucion: DevolucionRequest): Observable<any> {
    return this.http.post<any>(this.apiUrl, devolucion, { headers: this.getHeaders() });
  }
}