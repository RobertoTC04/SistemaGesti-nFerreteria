<div align="center">

# FerrePueblo · Sistema de Gestión para Ferretería

**Aplicación web full stack** para administrar inventario, clientes, proveedores, ventas, compras y devoluciones de una ferretería.

[Capturas](#capturas) · [Arquitectura](#arquitectura) · [Modelo de datos](#modelo-de-datos) · [Instalación](#instalación)

![Java](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0-6DB33F?logo=springboot&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?logo=mysql&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5-7952B3?logo=bootstrap&logoColor=white)

</div>

![Página de inicio](docs/img/inicio.png)

## El problema

En una ferretería, las ventas, las compras y el stock están conectados: cada venta reduce el inventario y cada entrega de un proveedor lo aumenta. Cuando se llevan por separado, los números dejan de coincidir.

## La solución

Un solo sistema que reúne el sitio público y el panel interno:

- **Sitio público:** inicio, catálogo de productos, nosotros y contacto.
- **Inventario:** alta, edición y listado de productos con stock y precios.
- **Ventas:** búsqueda de cliente y productos, cálculo de subtotal, IGV y total, tipo de pago y boleta o factura.
- **Compras:** solicitudes a proveedores, seguimiento de su estado y registro de entregas.
- **Devoluciones:** cambios y reembolsos asociados a una venta.
- **Clientes:** registro y búsqueda.
- **Acceso por roles:** administrador, gerente, vendedor, asistente de compras y almacenero ven opciones distintas.

## Capturas

| Panel administrativo | Catálogo público |
|---|---|
| ![Panel administrativo](docs/img/panel.png) | ![Catálogo](docs/img/catalogo.png) |

| Registrar venta | Lista de ventas |
|---|---|
| ![Registrar venta](docs/img/nueva-venta.png) | ![Lista de ventas](docs/img/ventas.png) |

| Solicitud de compra |
|---|
| ![Solicitud de compra](docs/img/nueva-compra.png) |

> Las capturas usan datos de ejemplo. Las cifras del panel son demostrativas.

## Arquitectura

```mermaid
flowchart LR
  U["Navegador"] --> F["Frontend<br/>Angular + TypeScript"]
  F -- "API REST, JSON" --> C
  subgraph B["Backend · Spring Boot"]
    C["Controller"] --> S["Service"] --> R["Repository<br/>Spring Data JPA"]
  end
  R --> D[("MySQL")]
```

## Modelo de datos

```mermaid
erDiagram
  CLIENTE ||--o{ VENTA : realiza
  USUARIO ||--o{ VENTA : registra
  TIPO_PAGO ||--o{ VENTA : "se paga con"
  VENTA ||--|{ DETALLE_VENTA : contiene
  PRODUCTO ||--o{ DETALLE_VENTA : aparece
  VENTA ||--o{ DEVOLUCION : genera
  PROVEEDOR ||--o{ PRODUCTO : abastece
  PROVEEDOR ||--o{ SOLICITUD_COMPRA : recibe
  SOLICITUD_COMPRA ||--o{ GUIA_ENTRADA : "se entrega con"
```

## Estructura del proyecto

```text
backend/      API REST: controladores, servicios, repositorios y entidades
frontend/     Aplicación Angular: páginas, servicios, modelos y guards
database/     Script de MySQL con tablas y datos de ejemplo
docs/img/     Capturas
```

## Instalación

**Requisitos:** Java 17, Node.js y MySQL 8.

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/RobertoTC04/SistemaGesti-nFerreteria.git
   cd SistemaGesti-nFerreteria
   ```
2. Crear la base de datos con sus datos de ejemplo:
   ```bash
   mysql -u root -p < database/script_FerrePueblo.sql
   ```
3. Ejecutar el backend en `http://localhost:8080`. El usuario y la contraseña de MySQL se configuran con las variables `DB_USERNAME` y `DB_PASSWORD`:
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```
4. En otra terminal, ejecutar el frontend en `http://localhost:4200`:
   ```bash
   cd frontend
   npm install
   npm start
   ```

## Seguridad

- El inicio de sesión se valida en el backend (`POST /api/auth/login`) contra la base de datos, no en el navegador.
- Las contraseñas se guardan como hash **BCrypt** y la API nunca las devuelve.
- Las credenciales de la base de datos se configuran con las variables de entorno `DB_USERNAME` y `DB_PASSWORD`.
- Las pantallas del panel se protegen con **Guards** de Angular según la sesión y el rol del usuario.

**Pendiente:** los demás endpoints de la API todavía no exigen un token de sesión. El siguiente paso es agregar Spring Security con JWT y validar los roles también en el backend.

### Usuarios de prueba

El script de la base de datos crea cinco usuarios de demostración, todos con la contraseña `FerreDemo2026`:
`Administrador`, `Gerente`, `Vendedor`, `AsistenteCompra` y `Almacenero`.

Si ya tenías la base de datos creada con una versión anterior, elimínala y ejecuta de nuevo `database/script_FerrePueblo.sql` (se pierden los datos que hayas cargado): las contraseñas antiguas, sin cifrar, ya no funcionan.

## Autor

**Roberto Torres Casapia** · Estudiante de Ingeniería de Sistemas Computacionales

[GitHub @RobertoTC04](https://github.com/RobertoTC04) · rtorrescasapia@gmail.com
