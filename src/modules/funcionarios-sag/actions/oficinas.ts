"use server"

import { getEnvHeader } from "@/global/services/consulActions";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url)
const { SagRegistroLog: sagLog } = require('@sag/registrologs')


export interface ZonaCobertura {
  codigoRegion: number;
  codigoComuna: number;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  region: {
    id: number;
    codRegion: number;
    nombreRegion: string;
    abreviaturaRegion: string;
    estadoRegion: number;
  };
  comuna: {
    id: number;
    codComuna: number;
    nombreComuna: string;
    provinciaCod: number;
    estadoComuna: number;
  };
}

export interface Direccion {
  direccion: string;
  codigoRegion: number;
  codigoComuna: number;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  region: {
    id: number;
    codRegion: number;
    nombreRegion: string;
    abreviaturaRegion: string;
    estadoRegion: number;
  };
  comuna: {
    id: number;
    codComuna: number;
    nombreComuna: string;
    provinciaCod: number;
    estadoComuna: number;
  };
}

export interface Oficina {
  uuid: string;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  slug: string;
  direcciones?: Direccion[];
  zonasCobertura?: ZonaCobertura[];
  tipoOficina?: {
    uuid: string;
    tipo: string;
    descripcion: string | null;
    activo: boolean;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
    slug: string;
  };
}

export interface OficinasFilters {
  codigoRegion?: number;
  codigoComuna?: number;
  slug?: string;
  page?: number;
  limit?: number;
}

export interface OficinasResponse {
  success: boolean;
  data: {
    data: Oficina[];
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
  };
  message?: string;
}

// Función para obtener oficinas directamente desde el cliente (requiere VPN)
export async function getOficinas(
  filters: OficinasFilters = {},
): Promise<OficinasResponse> {
  try {
    const params = new URLSearchParams();
    params.append("paginate", "false");
    params.append("withZonasCobertura", "true");
    params.append("withTipoOficina", "true");

    if (filters.page) params.append("page", filters.page.toString());
    if (filters.limit) params.append("limit", filters.limit.toString());
    if (filters.codigoRegion)
      params.append("codigoRegion", filters.codigoRegion.toString());
    if (filters.slug) params.append("slug", filters.slug);
    const consul = await getEnvHeader("API_BASE_URL");
    const url = consul?.envToObtain ?? process.env.API_BASE_URL;
    const urlAPI = `${url}/api/v1/oficinas?${params.toString()}`;


    const response = await fetch(urlAPI, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "OficinasClient/1.0",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const responseData = await response.json();

    return {
      success: responseData.success || true,
      data: responseData.data,
      message: responseData.message,
    };
  } catch (error) {
    sagLog.logError("❌ Error al cargar oficinas:", error);
    throw error;
  }
}