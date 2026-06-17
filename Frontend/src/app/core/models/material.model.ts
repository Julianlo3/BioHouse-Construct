export interface Material {
  id: number;
  nombre: string;
  descripcion: string;
  precioUnitario: number;
  unidad: string;
  stock: number;
<<<<<<< HEAD
=======
}

/** Respuesta del monolito: tabla material_price (catálogo de precios) */
export interface MaterialPrice {
  uuid: string;
  typeMaterial: string;
  description: string;
  price: number;
  createdAt?: string;
  updatedAt?: string;
>>>>>>> main
}