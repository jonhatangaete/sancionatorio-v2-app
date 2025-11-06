import { DenunciaFormData } from "./denuncia_form_data";
import { DenunciadoFormData } from "./denunciado_form_data";
import { RetencionFormData } from "./retencion_form_data";

export interface ProcesoInfraccionalData {
  denuncia: DenunciaFormData;
  denunciado: DenunciadoFormData;
  retenciones: RetencionFormData[];
}
