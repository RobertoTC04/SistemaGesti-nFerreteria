import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ClienteService } from '../../../../services/cliente.service';  // ← Cambiado
import { ClienteResponse } from '../../../../models/ClienteResponse';    // ← Cambiado

@Component({
  selector: 'app-formulario-cliente',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './formulario-cliente.html',
  styleUrl: './formulario-cliente.css',
})
export class FormularioCliente {

  cliente: ClienteResponse = {
    dni: '',
    nombres: '',
    apellidos: '',
    telefono: '',
    correo: ''
  };

  origen: string = '';

  constructor(
    private clienteService: ClienteService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Obtener el parámetro 'origen' de la URL
    this.route.queryParams.subscribe(params => {
      this.origen = params['origen'] || '';
      console.log('Origen:', this.origen);
    });
  }

  guardar(form: any): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    console.log('Cliente a guardar:', this.cliente);

    this.clienteService.crear(this.cliente).subscribe({
      next: (response: ClienteResponse) => {
        console.log('Cliente creado:', response);
        
        // Si viene desde ventas, volver a ventas
        if (this.origen === 'venta') {
          this.router.navigate(['/dashboard/ventas/nuevo']);
        } else {
          // Si no, volver a clientes
          this.router.navigate(['/dashboard/clientes']);
        }
      },
      error: (err: any) => {
        console.error('Error al crear cliente:', err);
        alert('Error al registrar el cliente');
      }
    });
  }

  cancelar(): void {
    // Si viene desde ventas, volver a ventas
    if (this.origen === 'venta') {
      this.router.navigate(['/dashboard/ventas/nuevo']);
    } else {
      // Si no, volver a clientes
      this.router.navigate(['/dashboard/clientes']);
    }
  }
}