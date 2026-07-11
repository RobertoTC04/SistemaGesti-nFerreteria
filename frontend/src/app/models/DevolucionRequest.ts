export interface DevolucionRequest {
    fechaDevolucion: string;
    motivo: string;
    idVenta: number;
    idUsuario: number;
    detalleDevolucion: DetalleDevolucionRequest[];
    nuevoProducto?: {           // ← NUEVO: producto para cambio
        idProducto: number;
        cantidad: number;
    };
}

export interface DetalleDevolucionRequest {
    idProducto: number;
    cantidad: number;
    motivo: string;
}