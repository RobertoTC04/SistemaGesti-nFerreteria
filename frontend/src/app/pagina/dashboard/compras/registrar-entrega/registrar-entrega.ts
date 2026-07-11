import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { ProveedorService, ProveedorResponse } from '../../../../services/proveedor.service';
import { ProductoService } from '../../../../services/producto.service';
import { EntregaService } from '../../../../services/entrega.service';
import { SolicitudService } from '../../../../services/solicitud.service';
import { ProductoResponse } from '../../../../models/ProductoResponse';
import { SolicitudResponse } from '../../../../models/SolicitudResponse';

interface DetalleEntrega {
  producto: ProductoResponse;
  cantidadSolicitada: number;
  cantidadRecibida: number;
  costoUnitario: number;
  subtotal: number;
  estadoProducto: string; // 'BUENO' | 'MALO'
}

@Component({
  selector: 'app-registrar-entrega',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './registrar-entrega.html',
  styleUrl: './registrar-entrega.css',
})
export class RegistrarEntrega implements OnInit{

  // Datos de la entrega
  idSolicitudCompra: number = 0;
  rucProveedor: string = '';
  fecha: string = new Date().toISOString().split('T')[0];

  // Proveedor
  proveedor: ProveedorResponse | null = null;
  proveedorEncontrado: boolean = false;
  mensajeError: string = '';
  cargando: boolean = false;

  // Solicitud
  solicitud: SolicitudResponse | null = null;
  solicitudEncontrada: boolean = false;
  mensajeErrorSolicitud: string = '';

  // Productos de la solicitud
  productos: DetalleEntrega[] = [];

  idUsuario: number = 1;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private proveedorService: ProveedorService,
    private solicitudService: SolicitudService,
    private productoService: ProductoService,
    private entregaService: EntregaService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
 
  }
  // ============================================
  // BUSCAR SOLICITUD Y PROVEEDOR
  // ============================================

  buscarSolicitud(): void {
    if (!this.idSolicitudCompra || this.idSolicitudCompra <= 0) {
        this.mensajeErrorSolicitud = 'Ingrese un número de solicitud válido';
        this.solicitud = null;
        this.solicitudEncontrada = false;
        this.productos = [];
        this.proveedor = null;
        this.proveedorEncontrado = false;
        this.cdr.detectChanges();
        return;
    }

    this.cargando = true;
    this.mensajeErrorSolicitud = '';
    this.solicitud = null;
    this.solicitudEncontrada = false;
    this.productos = [];
    this.proveedor = null;
    this.proveedorEncontrado = false;
    this.cdr.detectChanges();

    console.log('🔍 Buscando solicitud con ID:', this.idSolicitudCompra);

    this.solicitudService.buscar(this.idSolicitudCompra).subscribe({
        next: (data: any) => {
            console.log('✅ Solicitud encontrada:', data);
            console.log('📦 Detalle de la solicitud:', data.detalleSolicitud);
            console.log('📦 Cantidad de productos:', data.detalleSolicitud?.length || 0);
            
            // ✅ Asignar la solicitud
            this.solicitud = {
                idSolicitudCompra: data.idSolicitudCompra,
                fechaCotizacion: data.fechaCotizacion,
                montoTotal: data.montoTotal,
                estado: data.estado || 'PENDIENTE',
                proveedor: {
                    idProveedor: data.proveedor?.idProveedor,
                    nombreProveedor: data.proveedor?.nombreProveedor || '',
                    ruc: data.proveedor?.ruc || ''
                },
                usuario: {
                    idUsuario: data.usuario?.idUsuario || 0,
                    username: data.usuario?.nombreUsuario || data.usuario?.username || '',
                    nombres: data.usuario?.nombres || '',
                    apellidos: data.usuario?.apellidos || ''
                }
            };
            
            this.solicitudEncontrada = true;
            this.cargando = false;

            // ✅ Cargar el proveedor automáticamente
            if (data.proveedor) {
                this.proveedor = {
                    idProveedor: data.proveedor.idProveedor,
                    ruc: data.proveedor.ruc || '',
                    nombreProveedor: data.proveedor.nombreProveedor,
                    telefono: data.proveedor.telefono || '',
                    correo: data.proveedor.correo || '',
                    direccion: data.proveedor.direccion || ''
                };
                this.proveedorEncontrado = true;
                this.rucProveedor = data.proveedor.ruc || '';
            }

            // ✅ Cargar los productos de la solicitud
            if (data.detalleSolicitud && data.detalleSolicitud.length > 0) {
                console.log('🔄 Procesando productos...');
                this.productos = data.detalleSolicitud.map((item: any) => {
                    console.log('📦 Producto:', item.producto);
                    return {
                        producto: {
                            idProducto: item.producto.idProducto,
                            nombre: item.producto.nombre || '',
                            stock: item.producto.stock || 0,
                            precioVenta: item.producto.precioVenta || 0,
                            precioCompra: item.producto.precioCompra || 0,
                            descripcion: item.producto.descripcion || '',
                            estado: item.producto.estado || 'ACTIVO'
                        },
                        cantidadSolicitada: item.cantidad || 0,
                        cantidadRecibida: item.cantidad || 0,
                        costoUnitario: item.precioUnitario || 0,
                        subtotal: (item.precioUnitario || 0) * (item.cantidad || 0),
                        estadoProducto: 'BUENO'
                    };
                });
                console.log('✅ Productos asignados:', this.productos);
            } else {
                console.log('⚠️ La solicitud no tiene productos');
                this.mensajeErrorSolicitud = 'La solicitud no tiene productos';
            }

            this.cdr.detectChanges();
        },
        error: (err) => {
            console.error('❌ Error al buscar solicitud:', err);
            console.error('❌ Status:', err.status);
            console.error('❌ Error details:', err.error);
            
            this.solicitud = null;
            this.solicitudEncontrada = false;
            this.productos = [];
            
            if (err.status === 404) {
                this.mensajeErrorSolicitud = 'Solicitud no encontrada. Verifique el ID.';
            } else if (err.status === 500) {
                this.mensajeErrorSolicitud = 'Error en el servidor. Revisa la terminal del backend.';
            } else {
                this.mensajeErrorSolicitud = 'Error al buscar la solicitud.';
            }
            
            this.cargando = false;
            this.cdr.detectChanges();
        }
    });
}

  // ============================================
  // CALCULAR TOTALES
  // ============================================

  get cantidadTotal(): number {
    return this.productos.reduce((sum, item) => sum + item.cantidadRecibida, 0);
  }

  get subtotalTotal(): number {
    return this.productos.reduce((sum, item) => sum + item.subtotal, 0);
  }

  get costoPromedio(): number {
    if (this.cantidadTotal === 0) return 0;
    return Math.round((this.subtotalTotal / this.cantidadTotal) * 100) / 100;
  }

  // ============================================
  // ACTUALIZAR SUBTOTAL
  // ============================================

  actualizarSubtotal(item: DetalleEntrega): void {
    item.subtotal = item.cantidadRecibida * item.costoUnitario;
  }

  // ============================================
  // REGISTRAR ENTREGA
  // ============================================

  registrarEntrega(): void {
    if (!this.solicitudEncontrada) {
      alert('Primero debe buscar una solicitud válida');
      return;
    }

    if (this.productos.length === 0) {
      alert('No hay productos para entregar');
      return;
    }

    // Verificar que todas las cantidades sean válidas
    for (const item of this.productos) {
      if (item.cantidadRecibida < 1) {
        alert(`La cantidad recibida para "${item.producto.nombre}" debe ser mayor a 0`);
        return;
      }
      if (item.cantidadRecibida > item.cantidadSolicitada) {
        alert(`La cantidad recibida para "${item.producto.nombre}" no puede ser mayor a la solicitada (${item.cantidadSolicitada})`);
        return;
      }
    }

    const entregaData = {
      cantidad: this.cantidadTotal,
      costoUnitario: this.costoPromedio,
      subtotal: this.subtotalTotal,
      proveedor: { idProveedor: this.proveedor!.idProveedor },
      usuario: { idUsuario: this.idUsuario },
      idSolicitudCompra: this.idSolicitudCompra,
      detalleGuia: this.productos.map(item => ({
        producto: { idProducto: item.producto.idProducto! },
        cantidad: item.cantidadRecibida,
        costoUnitario: item.costoUnitario,
        subtotal: item.subtotal
      }))
    };

    console.log('Entrega a registrar:', JSON.stringify(entregaData, null, 2));

    this.entregaService.crear(entregaData).subscribe({
      next: (response) => {
        console.log('Entrega registrada exitosamente:', response);

        // Actualizar stock de productos (AUMENTAR)
        for (const item of this.productos) {
          this.productoService.aumentarStock(item.producto.idProducto!, item.cantidadRecibida).subscribe({
            next: (productoActualizado) => {
              console.log(`✅ Stock actualizado para ${productoActualizado.nombre}: ${productoActualizado.stock}`);
            },
            error: (err) => {
              console.error(`❌ Error al actualizar stock del producto ${item.producto.nombre}:`, err);
            }
          });
        }

        alert('Entrega registrada correctamente');
        this.router.navigate(['/dashboard/compras']);
      },
      error: (err) => {
        console.error('Error al registrar entrega:', err);
        if (err.error) {
          console.error('Detalles del error:', err.error);
        }
        alert('Error al registrar la entrega. Revisa la consola.');
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/dashboard/compras']);
  }
}