"use server";

import { getEnvHeader } from "@/global/services/consulActions";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url)
const { SagRegistroLog: sagLog } = require('@sag/registrologs')

// Definición de tipos para Modulo
export interface Modulo {
  id: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

// Tipos para las operaciones de módulos
export interface CreateModuloData {
  codigo: string;
  nombre: string;
  descripcion?: string;
  activo?: boolean;
}

export interface UpdateModuloData {
  codigo?: string;
  nombre?: string;
  descripcion?: string;
  activo?: boolean;
}

// Tipos para filtros y respuestas
export interface ModulosFilters {
  codigo?: string;
  nombre?: string;
  activo?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface ModulosResponse {
  data: {
    data: Modulo[];
    meta: {
      total: number;
      totalPages: number;
      currentPage: number;
      perPage: number;
      firstPage: number;
      lastPage: number;
      hasPages: boolean;
      hasMorePages: boolean;
      isEmpty: boolean;
      isNotEmpty: boolean;
      firstPageUrl?: string;
      lastPageUrl?: string;
      nextPageUrl?: string;
      previousPageUrl?: string;
    };
  };
  success: boolean;
  message: string;
}

// Función para construir URL con parámetros
async function buildApiUrl(endpoint: string, params?: Record<string, any>): Promise<string> {
  const consul = await getEnvHeader("API_BASE_URL");
  const urlAPI = consul?.envToObtain || process.env.API_BASE_URL || "";
  const url = new URL(`${urlAPI}/api/v1${endpoint}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.append(key, String(value));
      }
    });
  }

  return url.toString();
}

// Función para manejar respuestas de la API
async function handleApiResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type");

  if (!contentType || !contentType.includes("application/json")) {
    const text = await response.text();
    sagLog.logError("Respuesta no JSON:", text);
    throw new Error(
      `Error del servidor: ${response.status} - ${response.statusText}`,
    );
  }

  const data = await response.json();

  if (!response.ok) {
    sagLog.logError("Error de API:", data);

    if (data.errors && Array.isArray(data.errors)) {
      const errorMessages = data.errors
        .map((error: any) => error.message || error)
        .join(", ");
      throw new Error(errorMessages);
    }

    throw new Error(
      data.message || `Error ${response.status}: ${response.statusText}`,
    );
  }

  return data;
}

// Función para obtener módulos con filtros y paginación
export async function getModulos(
  filters: ModulosFilters = {},
): Promise<ModulosResponse> {
  try {
    const params: Record<string, any> = {};

    if (filters.codigo) params.codigo = filters.codigo;
    if (filters.nombre) params.nombre = filters.nombre;
    if (filters.activo !== undefined) params.activo = filters.activo;
    if (filters.sort) params.sort = filters.sort;
    if (filters.page) params.page = filters.page;
    if (filters.limit) params.limit = filters.limit;

    const url = await buildApiUrl("/modulos", params);

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const result = await handleApiResponse<ModulosResponse>(response);

    return result;
  } catch (error) {
    sagLog.logError("❌ Error al cargar módulos:", error);
    throw error;
  }
}

// Función para obtener módulos activos (para selectores)
export async function getModulosActivos(): Promise<{
  data: Modulo[];
  success: boolean;
  message: string;
}> {
  try {
    const url = await buildApiUrl("/modulos", { activo: true, limit: 100 });

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    const result = await handleApiResponse<ModulosResponse>(response);

    return {
      data: result.data.data,
      success: true,
      message: "Módulos activos cargados exitosamente",
    };
  } catch (error) {
    sagLog.logError("❌ Error al cargar módulos activos:", error);
    throw error;
  }
}

// Función para crear un nuevo módulo
export async function createModulo(
  moduloData: CreateModuloData,
): Promise<{ data: Modulo; success: boolean; message: string }> {
  try {
    const url = await buildApiUrl("/modulos");

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(moduloData),
    });

    const result = await handleApiResponse<{
      data: Modulo;
      success: boolean;
      message: string;
    }>(response);

    return result;
  } catch (error) {
    sagLog.logError("❌ Error al crear módulo:", error);
    throw error;
  }
}

// Función para actualizar un módulo existente
export async function updateModulo(
  id: number,
  moduloData: UpdateModuloData,
): Promise<{ data: Modulo; success: boolean; message: string }> {
  try {
    const url = await buildApiUrl(`/modulos/${id}`);

    const response = await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(moduloData),
    });

    const result = await handleApiResponse<{
      data: Modulo;
      success: boolean;
      message: string;
    }>(response);

    return result;
  } catch (error) {
    sagLog.logError("❌ Error al actualizar módulo:", error);
    throw error;
  }
}

// Función para desactivar un módulo
export async function deactivateModulo(
  id: number,
): Promise<{ data: Modulo; success: boolean; message: string }> {
  try {
    const url = await buildApiUrl(`/modulos/${id}`);

    const response = await fetch(url, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    const result = await handleApiResponse<{
      data: Modulo;
      success: boolean;
      message: string;
    }>(response);

    return result;
  } catch (error) {
    sagLog.logError("❌ Error al desactivar módulo:", error);
    throw error;
  }
}
