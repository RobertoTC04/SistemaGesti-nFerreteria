import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SolicitudResponse } from '../models/SolicitudResponse';
import { SolicitudRequest } from '../models/SolicitudRequest';
import { DetalleSolicitudResponse } from '../models/DetalleSolicitudResponse';

@Injectable({
  providedIn: 'root'
})
export class SolicitudService {

  private apiUrl = 'http://localhost:8080/api/solicitudes';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  listar(): Observable<SolicitudResponse[]> {
    return this.http.get<SolicitudResponse[]>(this.apiUrl, { headers: this.getHeaders() });
  }

  // ✅ MÉTODO BUSCAR
  buscar(id: number): Observable<DetalleSolicitudResponse> {
    console.log('📤 Haciendo GET a:', `${this.apiUrl}/${id}`);
    return this.http.get<DetalleSolicitudResponse>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
}

  crear(solicitud: SolicitudRequest): Observable<SolicitudResponse> {
    return this.http.post<SolicitudResponse>(this.apiUrl, solicitud, { headers: this.getHeaders() });
  }

  cambiarEstado(id: number, estado: string): Observable<SolicitudResponse> {
    return this.http.put<SolicitudResponse>(`${this.apiUrl}/${id}/estado?estado=${estado}`, {}, { headers: this.getHeaders() });
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }
}