export interface DenunciaFormData {
  numeroExpediente: number | null;
  tipoDenunciaId: string;
  numeroAdc: string;
  numeroFiscalizacion: string;
  nombreInspector: string;
  oficina: string;
  fechaDenuncia: string;
  coordenadasLugarControlado: string;
  fechaAudiencia: string;
  activo: boolean;
}
