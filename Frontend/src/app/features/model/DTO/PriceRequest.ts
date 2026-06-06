/** Request para generar un reporte de precio.
 *  Envia el ID del cliente, ID del modelo y las areas de cada piso
 *  al backend para calcular el costo total. */
export interface PriceRequest{
    /** ID del cliente solicitante. */
    idClient: number;
    /** ID del modelo 3D a cotizar. */
    idPModel: number;
    /** Areas en metros cuadrados de cada piso. */
    areas: number[];
}