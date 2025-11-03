export interface RetencionFormData {
  ambito: string;
  materia: string;
  especieProducto: string;
  nombreComun: string;
  nombreCientifico?: string;
  atributo: string;
  unidadMedida: string;
  cantidad: number | string;
  destinoObservaciones: string;
}
