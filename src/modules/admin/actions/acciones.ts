"use server";

import { getEnvHeader } from "@/global/services/consulActions";
import { createRequire } from "node:module";

// Constante para la URL base de la API

const require = createRequire(import.meta.url)
const { SagRegistroLog: sagLog } = require('@sag/registrologs')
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
    const consul = await getEnvHeader("API_BASE_URL");
    const url = consul?.envToObtain || process.env.API_BASE_URL;
    const response = await fetch(`${url}/api/v1/acciones/activas`, {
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
    sagLog.logError("Error fetching acciones activas:", error);
    throw error;
  }
}
