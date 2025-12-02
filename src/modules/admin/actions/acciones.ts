import { getEnvHeader } from "@/global/services/consulActions";

// Constante para la URL base de la API
const consul = await getEnvHeader("API_BASE_URL");
const API_BASE_URL = consul?.envToObtain;
// Definición de tipos para Accion
export interface Accion {
  id: number;
  nombre: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AccionesActivasResponse {
  data: Accion[];
  message: string;
  success: boolean;
}

// Obtener acciones activas para formularios
export async function getAccionesActivas(): Promise<AccionesActivasResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/acciones/activas`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error fetching acciones activas:", error);
    throw error;
  }
}
