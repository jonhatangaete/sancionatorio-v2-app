import { TipoIdentificacion } from "./tipo_identificacion";
import { TipoPersona } from "./tipo_persona";
import { Nacionalidad } from "./nacionalidad";
import { Region } from "@/modules/admin/actions/regiones";

export interface CatalogosResponse {
  tiposIdentificacion: TipoIdentificacion[];
  tiposPersona: TipoPersona[];
  nacionalidades: Nacionalidad[];
  regiones: Region[];
}
