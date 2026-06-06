/** Respuesta del endpoint de cotizacion/precio. */
export interface Response{
    /** ID de la cotizacion generada. */
    idPrice: number;
    /** ID del cliente. */
    idClient: number;
    /** ID del modelo cotizado. */
    idModel: number;
    /** Precio total calculado. */
    priceTotal: number;
    /** Areas de cada piso consideradas en el calculo. */
    areas: number[];
}