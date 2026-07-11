export interface EntregaRequest {
    cantidad: number;
    costoUnitario: number;
    subtotal: number;
    proveedor: { idProveedor: number };
    usuario: { idUsuario: number };
    idSolicitudCompra?: number;
    detalleGuia: DetalleGuiaRequest[];
}

export interface DetalleGuiaRequest {
    producto: { 
        idProducto: number;
        nombre?: string;
        precioCompra?: number;
    };
    cantidad: number;
    costoUnitario: number;
    subtotal: number;
}