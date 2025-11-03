import { TipoPersona } from "./tipo_persona";

export interface TiposPersonaResponse {
  data: TipoPersona[];
  success: boolean;
  message: string;
}
