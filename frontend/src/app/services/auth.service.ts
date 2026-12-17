import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

export interface Usuario {
    idUsuario: number;
    nombreUsuario: string;
    nombres: string;
    apellidos: string;
    correo: string;
    rol: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private apiUrl = 'http://localhost:8080/api/auth';
  private usuarioActual = signal<Usuario | null>(null);

  constructor(private http: HttpClient) {
    const session = localStorage.getItem('usuarioActual');
    if (session) {
      // Descarta la contraseña que guardaban las sesiones de versiones anteriores
      const { contraseña, ...usuario } = JSON.parse(session);
      this.guardarSesion(usuario);
    }
  }

  login(nombreUsuario: string, password: string): Observable<Usuario> {
    return this.http
      .post<Usuario>(`${this.apiUrl}/login`, { nombreUsuario, password })
      .pipe(tap(usuario => this.guardarSesion(usuario)));
  }

  cambiarPassword(nombreUsuario: string, passwordActual: string, passwordNueva: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/password`, { nombreUsuario, passwordActual, passwordNueva });
  }

  logout(): void {
    this.usuarioActual.set(null);
    localStorage.removeItem('usuarioActual');
    localStorage.removeItem('idUsuario');
  }

  private guardarSesion(usuario: Usuario): void {
    this.usuarioActual.set(usuario);
    localStorage.setItem('usuarioActual', JSON.stringify(usuario));
    localStorage.setItem('idUsuario', String(usuario.idUsuario));
  }

  // Método para OBTENER EL USUARIO ACTUAL
  getUsuarioActual(): Usuario | null {
    return this.usuarioActual();
  }

  getRol(): string | null {
    return this.usuarioActual()?.rol || null;
  }

  getIdUsuario(): number {
    return parseInt(localStorage.getItem('idUsuario') || '1');
  }

  // Método para VERIFICAR PERMISOS
  tienePermiso(permiso: string): boolean {
    const usuario = this.usuarioActual();
    if (!usuario) return false;
    
    const permisos: { [key: string]: string[] } = {
      'GERENTE': ['ver_productos', 'crear_productos', 'editar_productos', 'eliminar_productos', 
                  'ver_ventas', 'crear_ventas', 'ver_detalle_ventas', 'eliminar_ventas',
                  'ver_compras', 'crear_compras', 'ver_detalle_compras', 'eliminar_compras',
                  'ver_clientes', 'buscar_clientes'],
      'ADMINISTRADOR': ['ver_productos', 'crear_productos', 'editar_productos', 'eliminar_productos', 
                        'ver_ventas', 'crear_ventas', 'ver_detalle_ventas', 'eliminar_ventas',
                        'ver_compras', 'crear_compras', 'ver_detalle_compras', 'eliminar_compras',
                        'ver_clientes', 'buscar_clientes'],
      'VENDEDOR': ['ver_productos', 
                   'ver_ventas', 'crear_ventas', 'ver_detalle_ventas', 'eliminar_ventas',
                   'ver_clientes', 'buscar_clientes'],
      'ASISTENTE_COMPRA': ['ver_productos',
                           'ver_compras', 'crear_compras', 'ver_detalle_compras', 'eliminar_compras'],
      'ALMACENERO': ['ver_productos', 'ver_compras']
    };

    return permisos[usuario.rol]?.includes(permiso) || false;
  }

  hasRole(role: string): boolean {
    return this.tienePermiso(role);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('usuarioActual');
  }

  getUsername(): string {
    return this.usuarioActual()?.nombreUsuario || '';
  }

  getRoles(): string[] {
    const usuario = this.usuarioActual();
    return usuario ? [usuario.rol] : [];
  }
}
