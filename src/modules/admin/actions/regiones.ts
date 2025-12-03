import { getEnvHeader } from "@/global/services/consulActions";
import { NextRequest, NextResponse } from "next/server";

// URL base para la API de regiones - petición directa a la API externa
const consul = await getEnvHeader("API_BASE_REGIONES_URL");
const API_BASE_REGIONES_URL = consul?.envToObtain;

// Definición de tipos para Comuna
export interface Comuna {
  codigoComuna: string;
  nombreComuna: string;
  latitud: number;
  longitud: number;
}

// Definición de tipos para Provincia
export interface Provincia {
  codigoProvincia: string;
  nombreProvincia: string;
  latitud: number;
  longitud: number;
  comunas?: Comuna[];
}

// Definición de tipos para Region
export interface Region {
  codigoRegion: string;
  nombreRegion: string;
  abreviaturaRegion: string;
  latitud: number;
  longitud: number;
  provincias?: Provincia[];
  comunas?: Comuna[];
}

// Tipos para filtros y respuestas
export interface RegionesFilters {
  regionName?: string;
  page?: number;
  limit?: number;
  sort?: string;
  includeProvincias?: boolean;
  includeProvinciasWithComunas?: boolean;
}

export interface RegionesResponse {
  data: Region[];
  meta: {
    total: number;
    perPage: number;
    currentPage: number;
    lastPage: number;
    firstPage: number;
    firstPageUrl: string;
    lastPageUrl: string;
    nextPageUrl: string | null;
    previousPageUrl: string | null;
  };
}

// Función para construir URL con parámetros
function buildApiUrl(
  endpoint: string,
  params?: Record<string, any>,
  envUrl?: string | null,
): string {
  let url: URL;
  envUrl
    ? (url = new URL(`${envUrl}${endpoint}`))
    : (url = new URL(`${API_BASE_REGIONES_URL}${endpoint}`));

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
    console.error("Respuesta no JSON:", text);
    throw new Error(
      `Error del servidor: ${response.status} - ${response.statusText}`,
    );
  }

  const data = await response.json();

  if (!response.ok) {
    console.error("Error de API:", data);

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

// Función para obtener regiones con filtros y paginación
export async function getRegiones(
  filters: RegionesFilters = {},
): Promise<RegionesResponse> {
  try {
    const params: Record<string, any> = {};

    if (filters.regionName) params.regionName = filters.regionName;
    if (filters.page) params.page = filters.page;
    if (filters.limit) params.limit = filters.limit;
    if (filters.sort) params.sort = filters.sort;
    if (filters.includeProvincias)
      params.includeProvincias = filters.includeProvincias;
    if (filters.includeProvinciasWithComunas)
      params.includeProvinciasWithComunas =
        filters.includeProvinciasWithComunas;

    const consul = await getEnvHeader("API_REGIONES");
    const url = buildApiUrl("/api/v2/regiones", params, consul?.envToObtain);

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "RegionesClient/1.0",
      },
      cache: "no-store",
      next: { revalidate: 0 },
    });

    const result = await handleApiResponse<RegionesResponse>(response);

    return result;
  } catch (error) {
    console.error("❌ Error al cargar regiones:", error);
    throw error;
  }
}

// Función para obtener las comunas de una región
export async function getComunasByRegion(filters: any = {}): Promise<any> {
  try {
    const params: Record<string, any> = {};

    if (filters.includeProvinciasWithComunas)
      params.includeProvinciasWithComunas =
        filters.includeProvinciasWithComunas;
    if (filters.includeComunas) params.includeComunas = filters.includeComunas;

    const url = buildApiUrl(`/api/v2/regiones/${filters.codigoRegion}`, params);
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "RegionesClient/1.0",
      },
      cache: "no-store",
      next: { revalidate: 0 },
    });
    const result = await handleApiResponse<RegionesResponse>(response);
    return result;
  } catch (error) {
    console.error("❌ Error al cargar comunas:", error);
    throw error;
  }
}
