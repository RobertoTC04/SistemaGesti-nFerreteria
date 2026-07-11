import { Component, OnInit } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, Usuario } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit {

  mostrarLogin = false;
  mostrarCambioPassword = false;

  // Login
  usuario: string = '';
  password: string = '';
  errorMessage: string = '';

  // Cambio de contraseña
  usuarioCambio: string = '';
  passwordActual: string = '';
  passwordNueva: string = '';
  confirmarPassword: string = '';

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {}

  get usuarioActual(): Usuario | null {
    return this.authService.getUsuarioActual();
  }

  get isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  get username(): string {
    return this.authService.getUsername();
  }

  get roles(): string[] {
    return this.authService.getRoles();
  }

  abrirLogin(): void {
    this.mostrarLogin = true;
    this.errorMessage = '';
  }

  cerrarLogin(): void {
    this.mostrarLogin = false;
    this.usuario = '';
    this.password = '';
    this.errorMessage = '';
  }

  validarLogin(): void {
    const loginExitoso = this.authService.login(this.usuario, this.password);

    if (loginExitoso) {
      this.cerrarLogin();
      this.router.navigate(['/dashboard']);
    } else {
      this.errorMessage = 'Usuario o contraseña incorrectos';
    }
  }

  olvidoPassword(): void {
    this.mostrarCambioPassword = true;
  }

  cerrarCambioPassword(): void {
    this.mostrarCambioPassword = false;
  }

  cambiarPassword(): void {
    // Verificar que el usuario existe
    const usuario = this.authService.buscarUsuario(this.usuarioCambio);
    
    if (!usuario) {
      alert('El usuario no existe');
      return;
    }

    // Verificar contraseña actual
    if (this.passwordActual !== usuario.contraseña) {
      alert('La contraseña actual es incorrecta');
      return;
    }

    if (this.passwordNueva.trim() === '') {
      alert('Ingrese una nueva contraseña');
      return;
    }

    if (this.passwordNueva !== this.confirmarPassword) {
      alert('Las contraseñas nuevas no coinciden');
      return;
    }

    // Cambiar la contraseña
    const cambioExitoso = this.authService.cambiarPassword(
      this.usuarioCambio,
      this.passwordNueva
    );

    if (cambioExitoso) {
      alert('Contraseña cambiada correctamente');
      this.usuarioCambio = '';
      this.passwordActual = '';
      this.passwordNueva = '';
      this.confirmarPassword = '';
      this.mostrarCambioPassword = false;
    } else {
      alert('Error al cambiar la contraseña');
    }
  }

  cerrarSesion(): void {
    this.authService.logout();
    this.router.navigate(['/inicio']);
  }
}