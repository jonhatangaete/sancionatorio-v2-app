export interface ExpedienteDenunciado {
  id: string;
  rolExpediente: string;
  numeroAdc: string;
  fechaDenuncia: string;
  tipoProceso: "Infraccional" | "Abreviado";
  sentencia: string;
  valorMulta: number;
  valorPagado: number;
  urlResolucion?: string;
}
