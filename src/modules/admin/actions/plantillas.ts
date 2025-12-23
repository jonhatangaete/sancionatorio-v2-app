"use server";

import { getEnvHeader } from "@/global/services/consulActions";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url)
const { SagRegistroLog: sagLog } = require('@sag/registrologs')
export interface Plantilla {
  id: number;
  nombre: string;
  codigo: string;
  activo: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  relaciones?: Array<{
    etapaproceso_id: number;
    etapa_nombre: string;
    tipos_proceso: Array<{
      tipoproceso_id: number;
      tipo_nombre: string;
    }>;
  }>;
}

export interface PlantillasResponse {
  data: {
    data: Plantilla[];
    meta: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  };
  message: string;
  success: boolean;
}

export interface PlantillasFilters {
  page?: number;
  limit?: number;
  nombre?: string;
  activo?: boolean;
  tipoproceso_id?: number;
  etapaproceso_id?: number;
  sort?: string;
}

// Obtener todas las plantillas con paginación
export async function getPlantillas(
  filters?: PlantillasFilters,
): Promise<PlantillasResponse> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;

    const params = new URLSearchParams();

    if (filters?.nombre) {
      params.append("nombre", filters.nombre);
    }
    if (filters?.activo !== undefined) {
      params.append("activo", filters.activo.toString());
    }
    if (filters?.tipoproceso_id) {
      params.append("tipoproceso_id", filters.tipoproceso_id.toString());
    }
    if (filters?.etapaproceso_id) {
      params.append("etapaproceso_id", filters.etapaproceso_id.toString());
    }
    if (filters?.page) {
      params.append("page", filters.page.toString());
    }
    if (filters?.limit) {
      params.append("limit", filters.limit.toString());
    }
    if (filters?.sort) {
      params.append("sort", filters.sort);
    }

    const url = `${urlBase}/api/v1/plantillas${params.toString() ? `?${params.toString()}` : ""}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("Error en getPlantillas:", error);
    throw error;
  }
}

// Obtener plantillas activas
export async function getPlantillasActivas(): Promise<{
  data: Plantilla[];
  message: string;
  success: boolean;
}> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;
    const response = await fetch(`${urlBase}/api/v1/plantillas-activas`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("Error en getPlantillasActivas:", error);
    throw error;
  }
}

/**
 * Normaliza el nombre de la plantilla reemplazando espacios en blanco con guiones bajos
 * manteniendo las letras con tildes y caracteres especiales del español
 */
export async function normalizarNombrePlantilla(nombre: string): Promise<string> {
  return nombre
    .trim() // Eliminar espacios al inicio y final
    .replace(/\s+/g, "_") // Reemplazar uno o más espacios con guión bajo
    .replace(/[^\wáéíóúüñÁÉÍÓÚÜÑ\-_.]/g, "") // Mantener letras con tildes y ñ
    .toLowerCase(); // Convertir a minúsculas para consistencia
}

// Descargar plantilla en formato PDF o DOCX
export async function downloadPlantilla(
  plantillaId: number,
  plantillaNombre: string,
  formato: "pdf" | "docx",
): Promise<void> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;
    const url = `${urlBase}/api/v1/plantillas/${plantillaId}/generate?formato=${formato}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    // Obtener el blob del archivo
    const blob = await response.blob();

    // Normalizar el nombre de la plantilla
    const nombreNormalizado = normalizarNombrePlantilla(plantillaNombre);

    // Obtener el nombre del archivo desde los headers o generar uno
    const contentDisposition = response.headers.get("Content-Disposition");
    let filename = `${nombreNormalizado}_${Date.now()}.${formato}`;

    if (contentDisposition) {
    const match = contentDisposition?.match(
      /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/i
    );

    if (match?.[1]) {
     filename = match[1].replace(/['"]/g, "");
    }
}

    // Crear un enlace temporal y hacer clic para descargar
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  } catch (error) {
    sagLog.logError(`Error al descargar plantilla ${plantillaId}:`, error);
    throw error;
  }
}
