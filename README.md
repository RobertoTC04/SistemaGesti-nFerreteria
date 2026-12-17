<div align="center">

# FerrePueblo — Sistema de Gestión para Ferretería

**Aplicación full-stack para la administración integral de una ferretería:** inventario, clientes, proveedores, ventas, compras y devoluciones.

[![Java](https://img.shields.io/badge/Java-17-ED8B00?style=flat&logo=openjdk&logoColor=white)](https://www.java.com/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0-6DB33F?style=flat&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=flat&logo=angular&logoColor=white)](https://angular.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](#licencia)

</div>

---

## Descripción del proyecto

**FerrePueblo** es un sistema web full-stack desarrollado para digitalizar la operación diaria de una ferretería. Cubre el ciclo completo del negocio: desde el registro de un cliente y la gestión del catálogo de productos, hasta el proceso de compras a proveedores, ventas al público y devoluciones.

El proyecto fue construido desde cero, separando responsabilidades entre un **backend REST API** en Spring Boot y un **frontend SPA** en Angular, conectados a una base de datos **MySQL** con un modelo relacional propio.

## Funcionalidades principales

-  **Autenticación y control de acceso** — Inicio de sesión con guards de ruta y permisos por rol de usuario
-  **Gestión de clientes** — Alta, edición, búsqueda y listado de clientes
-  **Gestión de inventario** — Registro y control de productos, con formularios de alta/edición
-  **Gestión de proveedores** — Administración de proveedores del negocio
-  **Módulo de compras** — Solicitudes de compra a proveedores, seguimiento de solicitudes y registro de entregas (guías de entrada)
-  **Módulo de ventas** — Registro de ventas con detalle de productos, tipos de pago y visualización de venta detallada
-  **Gestión de devoluciones** — Registro y control de devoluciones asociadas a una venta
-  **Dashboard administrativo** — Panel central con acceso a todos los módulos del sistema

## Arquitectura

El proyecto sigue una arquitectura **cliente-servidor desacoplada**, con el frontend consumiendo una API REST expuesta por el backend.

```
┌─────────────────────┐         REST API          ┌──────────────────────┐         SQL         ┌─────────────┐
│   Angular Frontend   │ ───────────────────────▶ │  Spring Boot Backend  │ ──────────────────▶ │    MySQL     │
│  (SPA - TypeScript)  │ ◀─────────────────────── │   (Java - Maven)      │ ◀────────────────── │   Database   │
└─────────────────────┘        JSON / HTTP         └──────────────────────┘                      └─────────────┘
```

El backend sigue el patrón en capas estándar de Spring Boot:

```
Controller  →  Service  →  Repository  →  Entity (JPA)
```

## Stack tecnológico

**Backend**
- Java 17
- Spring Boot 4.0 (Spring Web, Spring Data JPA)
- Hibernate ORM
- Maven
- MySQL Connector/J

**Frontend**
- Angular 21
- TypeScript
- HTML5 / CSS3
- Angular Router con Guards (autenticación y permisos)

**Base de datos**
- MySQL

**Herramientas**
- Visual Studio Code
- Git / GitHub

## Estructura del repositorio

```
FerrePueblo/
├── backend/                 # API REST en Spring Boot
│   ├── src/main/java/com/example/backend/
│   │   ├── controller/       # Controladores REST (Cliente, Producto, Venta, etc.)
│   │   ├── model/
│   │   │   ├── entity/        # Entidades JPA
│   │   │   ├── repository/    # Repositorios Spring Data
│   │   │   └── service/       # Lógica de negocio
│   │   └── BackendApplication.java
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml
│
├── frontend/                 # SPA en Angular
│   └── src/app/
│       ├── guards/            # auth.guard.ts, permisos.guard.ts
│       ├── layout/             # header, footer, sidebar
│       ├── models/             # Interfaces TypeScript (DTOs)
│       ├── pagina/
│       │   └── dashboard/       # clientes, compras, ventas, productos
│       └── services/            # Servicios HTTP hacia la API
│
└── database/
    └── script_FerrePueblo.sql   # Script de creación de la base de datos
```

## Instalación y ejecución local

### Requisitos previos

- [Java 17+](https://www.oracle.com/java/technologies/downloads/)
- [Node.js](https://nodejs.org/) y npm
- [Angular CLI](https://angular.dev/tools/cli) (`npm install -g @angular/cli`)
- [MySQL](https://dev.mysql.com/downloads/) 8.0+
- Maven (o usar el wrapper `mvnw` incluido)

### 1. Clonar el repositorio

```bash
git clone https://github.com/RobertoTC04/SistemaGesti-nFerreteria.git
cd SistemaGesti-nFerreteria
```

### 2. Configurar la base de datos

Creá la base de datos en MySQL y ejecutá el script incluido:

```bash
mysql -u root -p -e "CREATE DATABASE ferreteria_bd;"
mysql -u root -p ferreteria_bd < database/script_FerrePueblo.sql
```

### 3. Configurar y ejecutar el backend

En `backend/src/main/resources/application.properties`, el proyecto usa variables de entorno con valores por defecto:

```properties
spring.datasource.username=${DB_USERNAME:root}
spring.datasource.password=${DB_PASSWORD:mysql}
```

Si tu contraseña de MySQL es distinta, definila como variable de entorno o edita el valor por defecto localmente.

```bash
cd backend
./mvnw spring-boot:run
```

El backend queda disponible en `http://localhost:8080`.

### 4. Ejecutar el frontend

```bash
cd frontend
npm install
ng serve
```

La aplicación queda disponible en `http://localhost:4200`.

## Modelo de datos (resumen)

El sistema gestiona, entre otras, las siguientes entidades principales:

| Entidad | Descripción |
|---|---|
| `Usuario` | Usuarios del sistema con roles y permisos |
| `Cliente` | Clientes registrados para la venta |
| `Producto` | Catálogo de productos e inventario |
| `Proveedor` | Proveedores de mercadería |
| `SolicitudCompra` / `DetalleSolicitudCompra` | Solicitudes de compra a proveedores |
| `GuiaEntrada` / `DetalleGuiaEntrada` | Registro de entregas/recepción de mercadería |
| `Venta` / `DetalleVenta` | Registro de ventas realizadas |
| `Devolucion` / `DetalleDevolucion` | Devoluciones asociadas a una venta |
| `TipoPago` | Formas de pago aceptadas |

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

**Roberto Torres**  
Correo: rtorrescasapia@gmail.com  
GitHub: [RobertoTC04](https://github.com/RobertoTC04)

---

<div align="center">

Proyecto desarrollado con fines de portafolio profesional.

</div>
