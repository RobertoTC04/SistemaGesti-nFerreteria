import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ClienteResponse } from '../../../models/ClienteResponse';
import { ClienteService } from '../../../services/cliente.service';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css',
})
export class Clientes {

  codigoCliente: number = 0;
  clientes: ClienteResponse[] = [];

  constructor(
    private clienteService: ClienteService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  buscarCliente(): void {
    if (this.codigoCliente <= 0) {
      alert('Ingrese un código de cliente válido');
      return;
    }

    // Limpiar tabla antes de buscar
    this.clientes = [];
    this.cdr.detectChanges();  

    this.clienteService.buscar(this.codigoCliente).subscribe({
      next: (data: ClienteResponse) => {
        this.clientes = [data];
        this.cdr.detectChanges();  // ← Forzar actualización después de recibir datos
        console.log('Cliente encontrado:', data);
      },
      error: (err: any) => {
        console.error('Error al buscar cliente:', err);
        this.clientes = [];
        this.cdr.detectChanges();  // ← Forzar actualización en caso de error
        alert('Cliente no encontrado');
      }
    });
  }

  nuevoCliente(): void {
    // Navegar sin parámetro (origen vacío)
    this.router.navigate(['/dashboard/clientes/nuevo']);
  }

  aceptar(): void {
    this.router.navigate(['/dashboard']);
  }

  cerrar(): void {
    this.router.navigate(['/dashboard']);
  }
}