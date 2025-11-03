import { TipoIdentificacion } from "./tipo_identificacion";

export interface TiposIdentificacionResponse {
  data: TipoIdentificacion[];
  success: boolean;
  message: string;
}
