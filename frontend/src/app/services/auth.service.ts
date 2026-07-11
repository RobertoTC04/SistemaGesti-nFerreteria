import { Injectable, signal } from '@angular/core';

export interface Usuario {
    idUsuario: number;
    nombreUsuario: string;
    contraseña: string;
    nombres: string;
    apellidos: string;
    correo: string;
    rol: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private usuarios: Usuario[] = [
    { idUsuario: 1, nombreUsuario: 'Administrador', contraseña: '123', nombres: 'Juan', apellidos: 'Perez', correo: 'admin@ferrepueblo.com', rol: 'ADMINISTRADOR' },
    { idUsuario: 2, nombreUsuario: 'Gerente', contraseña: '123', nombres: 'Carlos', apellidos: 'Lopez', correo: 'gerente@ferrepueblo.com', rol: 'GERENTE' },
    { idUsuario: 3, nombreUsuario: 'Vendedor', contraseña: '123', nombres: 'Pedro', apellidos: 'Garcia', correo: 'vendedor@ferrepueblo.com', rol: 'VENDEDOR' },
    { idUsuario: 4, nombreUsuario: 'AsistenteCompra', contraseña: '123', nombres: 'Maria', apellidos: 'Torres', correo: 'asistente@ferrepueblo.com', rol: 'ASISTENTE_COMPRA' },
    { idUsuario: 5, nombreUsuario: 'Almacenero', contraseña: '123', nombres: 'Luis', apellidos: 'Ramirez', correo: 'almacenero@ferrepueblo.com', rol: 'ALMACENERO' }
  ];

  private usuarioActual = signal<Usuario | null>(null);

  constructor() {
    const session = localStorage.getItem('usuarioActual');
    if (session) {
      this.usuarioActual.set(JSON.parse(session));
    }
  }

  login(username: string, password: string): boolean {
    const usuario = this.usuarios.find(u => 
      u.nombreUsuario === username && u.contraseña === password
    );

    if (usuario) {
      this.usuarioActual.set(usuario);
      localStorage.setItem('usuarioActual', JSON.stringify(usuario));
      localStorage.setItem('idUsuario', String(usuario.idUsuario));
      return true;
    }
    return false;
  }

  logout(): void {
    this.usuarioActual.set(null);
    localStorage.removeItem('usuarioActual');
    localStorage.removeItem('idUsuario');
  }

  // ✅ MÉTODO PARA OBTENER EL USUARIO ACTUAL
  getUsuarioActual(): Usuario | null {
    return this.usuarioActual();
  }

  getRol(): string | null {
    return this.usuarioActual()?.rol || null;
  }

  getIdUsuario(): number {
    return parseInt(localStorage.getItem('idUsuario') || '1');
  }

  // ✅ MÉTODO PARA VERIFICAR PERMISOS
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

  buscarUsuario(username: string): Usuario | undefined {
  return this.usuarios.find(u => u.nombreUsuario === username);
}

// Cambiar contraseña de un usuario
cambiarPassword(username: string, nuevaPassword: string): boolean {
  const usuario = this.usuarios.find(u => u.nombreUsuario === username);
  if (!usuario) return false;
  
  usuario.contraseña = nuevaPassword;
  
  // Si es el usuario actual, actualizar la sesión
  const actual = this.usuarioActual();
  if (actual && actual.nombreUsuario === username) {
    const usuarioActualizado = { ...actual, contraseña: nuevaPassword };
    this.usuarioActual.set(usuarioActualizado);
    localStorage.setItem('usuarioActual', JSON.stringify(usuarioActualizado));
  }
  
  return true;
}
}