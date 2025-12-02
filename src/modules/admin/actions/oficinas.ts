// URL base para la API de oficinas (API externa que requiere VPN)

import { getEnvHeader } from "@/global/services/consulActions";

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
    params.append("paginate", "true");
    params.append("withZonasCobertura", "true");
    params.append("withTipoOficina", "true");

    if (filters.page) params.append("page", filters.page.toString());
    if (filters.limit) params.append("limit", filters.limit.toString());
    if (filters.codigoRegion)
      params.append("codigoRegion", filters.codigoRegion.toString());
    if (filters.slug) params.append("slug", filters.slug);
    const consul = await getEnvHeader("OFICINAS_API_URL");
    const url = `${consul?.envToObtain}/api/v1/organizacion/oficinas?${params.toString()}`;

    const response = await fetch(url, {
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
    console.error("❌ Error al cargar oficinas:", error);
    throw error;
  }
}

async function buildApiUrl(
  endpoint: string,
  params?: Record<string, any>,
): Promise<string> {
  const consul = await getEnvHeader("API_BASE_URL");
  const url = new URL(`${consul?.envToObtain}${endpoint}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.append(key, String(value));
      }
    });
  }

  return url.toString();
}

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
