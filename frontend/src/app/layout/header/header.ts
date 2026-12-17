import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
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
    private authService: AuthService,
    private cdr: ChangeDetectorRef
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
    this.errorMessage = '';
    this.authService.login(this.usuario, this.password).subscribe({
      next: () => {
        this.cerrarLogin();
        this.router.navigate(['/dashboard']);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage = error.status === 401 || error.status === 400
          ? 'Usuario o contraseña incorrectos'
          : 'No se pudo conectar con el servidor';
        this.cdr.markForCheck();
      }
    });
  }

  olvidoPassword(): void {
    this.mostrarCambioPassword = true;
  }

  cerrarCambioPassword(): void {
    this.mostrarCambioPassword = false;
  }

  cambiarPassword(): void {
    if (this.passwordNueva.trim().length < 6) {
      alert('La nueva contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (this.passwordNueva !== this.confirmarPassword) {
      alert('Las contraseñas nuevas no coinciden');
      return;
    }

    this.authService.cambiarPassword(this.usuarioCambio, this.passwordActual, this.passwordNueva).subscribe({
      next: () => {
        alert('Contraseña cambiada correctamente');
        this.usuarioCambio = '';
        this.passwordActual = '';
        this.passwordNueva = '';
        this.confirmarPassword = '';
        this.mostrarCambioPassword = false;
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        alert(error.status === 401
          ? 'El usuario o la contraseña actual son incorrectos'
          : 'No se pudo cambiar la contraseña');
      }
    });
  }

  cerrarSesion(): void {
    this.authService.logout();
    this.router.navigate(['/inicio']);
  }
}