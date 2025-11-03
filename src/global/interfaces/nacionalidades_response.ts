import { Nacionalidad } from "./nacionalidad";

export interface NacionalidadesResponse {
  data: Nacionalidad[];
  success: boolean;
  message: string;
}
