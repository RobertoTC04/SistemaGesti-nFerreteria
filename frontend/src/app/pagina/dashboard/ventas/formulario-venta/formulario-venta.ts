import { ChangeDetectorRef, Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClienteResponse } from '../../../../models/ClienteResponse';
import { ClienteService } from '../../../../services/cliente.service';
import { ProductoResponse } from '../../../../models/ProductoResponse';
import { ProductoService } from '../../../../services/producto.service';
import { VentaRequest } from '../../../../models/VentaRequest';
import { VentaService } from '../../../../services/venta.service';
import { AuthService } from '../../../../services/auth.service';

// Interface para el detalle de venta
interface DetalleVenta {
  producto: ProductoResponse;
  cantidad: number;
  subtotal: number;
}

@Component({
  selector: 'app-formulario-venta',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './formulario-venta.html',
  styleUrl: './formulario-venta.css',
})
export class FormularioVenta {
  // Datos del cliente
  codigoCliente: string = '';
  nombreCliente: string = '';
  clienteEncontrado: boolean = false;
  mensajeError: string = '';
  clientes: ClienteResponse[] = [];
  cargando: boolean=false;

  // Datos del producto
  busquedaProducto: string = '';
  productosSugeridos: ProductoResponse[] = [];
  mostrarSugerencias: boolean = false;

  // Detalle de venta
  detalleVenta: DetalleVenta[] = [];
  totalVenta: number = 0;

  // Variables para el producto seleccionado
  productoSeleccionado: ProductoResponse | null = null;
  cantidadProducto: number = 1;

  tipoPagoSeleccionado: string = 'EFECTIVO';
  tipoComprobanteSeleccionado: string = 'FACTURA';
  idUsuario: number = 1;
  subtotal: number = 0;
  igv: number = 0;
  totalPagar: number = 0;

  constructor(
    private router: Router,
    private clienteService: ClienteService,
    private cdr: ChangeDetectorRef,
    private productoService: ProductoService,
    private ventaService: VentaService,
    private authService: AuthService
  ){}

   ngOnInit(): void {
  this.idUsuario = this.authService.getIdUsuario();
  } 
  // Buscar cliente por ID
  buscarCliente(): void {
    if (!this.codigoCliente) {
      this.mensajeError = 'Por favor, ingrese un código de cliente';
      this.nombreCliente = '';
      this.clienteEncontrado = false;
      this.cdr.detectChanges();
      return;
    }

    // Limpiar mensajes anteriores
    this.mensajeError = '';
    this.nombreCliente = '';
    this.clienteEncontrado = false;
    this.cargando = true;
    this.cdr.detectChanges();

    const id = parseInt(this.codigoCliente);

    console.log('Buscando cliente con ID:', id);

    this.clienteService.buscar(id).subscribe({
      next: (cliente) => {
        console.log('Cliente encontrado:', cliente);
        this.nombreCliente = `${cliente.nombres} ${cliente.apellidos}`;
        this.clienteEncontrado = true;
        this.mensajeError = '';
        this.cargando = false;
        this.cdr.detectChanges();  // ← Forzar actualización después de recibir datos
        console.log('Nombre asignado:', this.nombreCliente);
      },
      error: (err) => {
        console.error('Error al buscar cliente:', err);
        this.nombreCliente = '';
        this.clienteEncontrado = false;
        this.mensajeError = 'Cliente no registrado';
        this.cargando = false;
        this.cdr.detectChanges();  // ← Forzar actualización en error
      }
    });
  }

  // Limpiar cuando se presiona Enter o se cambia el código
  limpiarBusqueda(): void {
    if (!this.codigoCliente) {
      this.nombreCliente = '';
      this.clienteEncontrado = false;
      this.mensajeError = '';
      this.cdr.detectChanges();
    }
  }

  buscarProductos(): void {
    if (!this.busquedaProducto || this.busquedaProducto.length < 2) {
      this.productosSugeridos = [];
      this.mostrarSugerencias = false;
      return;
    }

    // Buscar productos por nombre
    this.productoService.listar().subscribe({
      next: (productos) => {
        // Filtrar localmente por nombre
        this.productosSugeridos = productos.filter(p => 
          p.nombre.toLowerCase().includes(this.busquedaProducto.toLowerCase())
        );
        this.mostrarSugerencias = this.productosSugeridos.length > 0;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al buscar productos:', err);
        this.productosSugeridos = [];
        this.mostrarSugerencias = false;
      }
    });
  }

  seleccionarProducto(producto: ProductoResponse): void {
    this.productoSeleccionado = producto;
    this.busquedaProducto = producto.nombre;
    this.mostrarSugerencias = false;
    this.cantidadProducto = 1;
    this.cdr.detectChanges();
  }

  ocultarSugerencias(): void {
    // Retrasar para permitir que el click en la sugerencia se ejecute
    setTimeout(() => {
      this.mostrarSugerencias = false;
      this.cdr.detectChanges();
    }, 200);
  }

  agregarProducto(): void {
    if (!this.productoSeleccionado) {
      alert('Primero busque y seleccione un producto');
      return;
    }

    if (this.cantidadProducto < 1) {
      alert('La cantidad debe ser mayor a 0');
      return;
    }

    // Verificar si el producto ya está en el detalle
    const existente = this.detalleVenta.find(
      d => d.producto.idProducto === this.productoSeleccionado?.idProducto
    );

    if (existente) {
      alert('Este producto ya está agregado. Puede modificar la cantidad directamente en la tabla.');
      return;
    }
    // Calcular subtotal
    const subtotal = this.productoSeleccionado.precioVenta * this.cantidadProducto;

    // Agregar al detalle
    this.detalleVenta.push({
      producto: this.productoSeleccionado,
      cantidad: this.cantidadProducto,
      subtotal: subtotal
    });
    // Actualizar total
    this.calcularTotal();

    // Limpiar selección
    this.productoSeleccionado = null;
    this.busquedaProducto = '';
    this.cantidadProducto = 1;
    this.mostrarSugerencias = false;

    console.log('Producto agregado:', this.detalleVenta);
    this.cdr.detectChanges();
  }

  eliminarProducto(index: number): void {
    this.detalleVenta.splice(index, 1);
    this.calcularTotal();
    this.cdr.detectChanges();
  }

  actualizarCantidad(index: number, nuevaCantidad: number): void {
    if (nuevaCantidad < 1) {
      alert('La cantidad debe ser mayor a 0');
      return;
    }
    const item = this.detalleVenta[index];
    item.cantidad = nuevaCantidad;
    item.subtotal = item.producto.precioVenta * nuevaCantidad;
    this.calcularTotal();
    this.cdr.detectChanges();
  }

  calcularTotal(): void {
  // Calcular subtotal (suma de todos los productos)
  this.subtotal = this.detalleVenta.reduce((sum, item) => sum + item.subtotal, 0);
  this.subtotal = Math.round(this.subtotal * 100) / 100;
  
  // Calcular IGV (18%)
  this.igv = Math.round((this.subtotal * 0.18) * 100) / 100;
  
  // Calcular total a pagar
  this.totalPagar = Math.round((this.subtotal + this.igv) * 100) / 100;
  }

  cancelar(): void{
    this.router.navigate(['/dashboard/ventas']);
  }

  registrarVenta(): void {
  // Validaciones
  if (!this.clienteEncontrado) {
    alert('Primero debe buscar un cliente válido');
    return;
  }

  if (this.detalleVenta.length === 0) {
    alert('Debe agregar al menos un producto');
    return;
  }

  // Validación de stock
  for (const item of this.detalleVenta) {
    if (item.producto.stock === undefined || item.producto.stock < item.cantidad) {
      alert(`No hay suficiente stock para "${item.producto.nombre}". Stock disponible: ${item.producto.stock || 0}`);
      return;
    }
  }

  const idTipoPago = this.obtenerIdTipoPago(this.tipoPagoSeleccionado);

  const ventaData = {
    fechaVenta: new Date().toISOString().split('T')[0],
    subtotal: this.subtotal,
    igv: this.igv,
    total: this.totalPagar,
    tipoComprobante: this.tipoComprobanteSeleccionado,
    cliente: { idCliente: parseInt(this.codigoCliente) },
    usuario: { idUsuario: this.idUsuario },
    tipoPago: { idTipoPago: idTipoPago },
    detalleVenta: this.detalleVenta.map(item => ({
      producto: { idProducto: item.producto.idProducto! },  // ✅ Solo el ID
      cantidad: item.cantidad,
      precioUnitario: item.producto.precioVenta,
      subtotal: item.subtotal
    }))
  };

  console.log('Enviando datos al backend:', JSON.stringify(ventaData, null, 2));

  this.ventaService.crear(ventaData).subscribe({
    next: (response) => {
      console.log('Venta creada exitosamente:', response);
      
      for (const item of this.detalleVenta) {
        this.productoService.actualizarStock(item.producto.idProducto!, item.cantidad).subscribe({
          next: (productoActualizado) => {
            console.log(`✅ Stock actualizado para ${productoActualizado.nombre}: ${productoActualizado.stock}`);
          },
          error: (err) => {
            console.error(`❌ Error al actualizar stock del producto ${item.producto.nombre}:`, err);
          }
        });
      }
      
      this.router.navigate(['/dashboard/ventas']);
    },
    error: (err) => {
      console.error('Error al crear venta:', err);
      alert('Error al registrar la venta. Revisa la consola para más detalles.');
    }
  });
}

  obtenerIdTipoPago(tipo: string): number {
  const tipos: { [key: string]: number } = {
    'EFECTIVO': 1,
    'TARJETA': 2,
    'TRANSFERENCIA': 3,
    'YAPE': 4
  };
  return tipos[tipo] || 1;
}

registrarCliente(): void {
  // Navegar al formulario de cliente con un parámetro 'origen=venta'
  this.router.navigate(['/dashboard/clientes/nuevo'], { 
    queryParams: { origen: 'venta' } 
  });
}
}
