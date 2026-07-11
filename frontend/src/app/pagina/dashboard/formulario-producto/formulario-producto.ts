import { Component ,ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProductoService } from '../../../services/producto.service';
import { ActivatedRoute } from '@angular/router';
import { OnInit } from '@angular/core';
import { ProductoResponse } from '../../../models/ProductoResponse'; 


@Component({
  selector: 'app-formulario-producto',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './formulario-producto.html',
  styleUrl: './formulario-producto.css',
})
export class FormularioProducto implements OnInit{

  producto:ProductoResponse={
    //idProducto: 0,
    nombre: '',
    stock: 0,
    precioVenta: 0,
    precioCompra: 0,
    descripcion: '',
    estado: 'ACTIVO'
  };
  

  id?:number;
  esEditar=false;

  constructor(
    private productoService: ProductoService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  guardar(form: any) {
    if (form.invalid) {
    form.control.markAllAsTouched();
    return;
  }

  if (this.esEditar) {

    this.productoService
      .actualizar(this.id!, this.producto as any)
      .subscribe({

        next: () => {
          this.router.navigate(
            ['/dashboard/productos']
          );
        },

        error: (err) => {
          console.log(err);
        }

      });

  } else {

    this.productoService
      .crear(this.producto as any)
      .subscribe({

        next: () => {
          this.router.navigate(
            ['/dashboard/productos']
          );
        },

        error: (err) => {
          console.log(err);
        }

      });
  }
  }

  ngOnInit(): void {
     const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.id = Number(idParam);
      this.esEditar = true;

      this.productoService.buscar(this.id).subscribe({
        next: (data) => {
          console.log("PRODUCTO:", data);
          console.log("ID recibido:", this.id);
          
          const estadoNormalizado = data.estado ? data.estado.toUpperCase() : 'ACTIVO';
          
          this.producto = { 
            ...data,
            estado: estadoNormalizado
          };
          
          console.log("Estado normalizado:", this.producto.estado);
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.log(err);
          alert('Error al cargar el producto');
        }
      });
    }
  }
}

    
    
