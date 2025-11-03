import { TipoDenuncia } from "./tipo_denuncia";

export interface TiposDenunciaResponse {
  data: TipoDenuncia[];
  success: boolean;
  message: string;
}
