export interface DenunciaFormData {
  numeroExpediente: number | null;
  tipoDenunciaId: string;
  numeroAdc: string;
  numeroFiscalizacion: string;
  nombreInspector: string;
  oficina: string;
  fechaDenuncia: string;
  coordenadasLugarControlado: string;
  coordenadasEstablecimiento: any[];
  fechaAudiencia: string;
  activo: boolean;
}
