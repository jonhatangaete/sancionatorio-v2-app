"use server";

import { getEnvHeader } from "@/global/services/consulActions";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url)
const { SagRegistroLog: sagLog } = require('@sag/registrologs')
// Definición de tipos para Permiso
export interface Permiso {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  moduloId: number;
  accionId?: number;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  concedido?: boolean;
  moduloRelacion?: {
    id: number;
    codigo: string;
    nombre: string;
    descripcion: string | null;
    activo: boolean;
  };
  accionRelacion?: {
    id: number;
    nombre: string;
    activo: boolean;
  };
}

export interface PermisosResponse {
  data: {
    data: Permiso[];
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

export interface PermisosFilters {
  page?: number;
  limit?: number;
  nombre?: string;
  moduloId?: number;
  accionId?: number;
  activo?: boolean | string;
  sort?: string;
}

// Definición de tipos para Modulo
export interface Modulo {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface ModulosResponse {
  data: {
    data: Modulo[];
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

export interface ModulosFilters {
  page?: number;
  limit?: number;
  nombre?: string;
  codigo?: string;
  activo?: boolean;
  sort?: string;
}

// Interfaz para la creación de permisos
export interface PermisoCreateData {
  codigo: string;
  nombre: string;
  descripcion?: string;
  moduloId: number;
  accionId: number;
  activo?: boolean;
}

// Interfaz para la actualización de permisos
export interface PermisoUpdateData {
  codigo?: string;
  nombre?: string;
  descripcion?: string;
  moduloId?: number;
  accionId?: number;
  activo?: boolean;
}

// Interfaz para la creación de módulos
export interface ModuloCreateData {
  codigo: string;
  nombre: string;
  descripcion?: string;
  activo?: boolean;
}

// Interfaz para la actualización de módulos
export interface ModuloUpdateData {
  codigo?: string;
  nombre?: string;
  descripcion?: string;
  activo?: boolean;
}

// Obtener lista de permisos con paginación y filtros
export async function getPermisos(
  filtros: PermisosFilters = {},
): Promise<PermisosResponse> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;
    const searchParams = new URLSearchParams();

    if (filtros.page) searchParams.set("page", filtros.page.toString());
    if (filtros.limit) searchParams.set("limit", filtros.limit.toString());
    if (filtros.nombre) searchParams.set("nombre", filtros.nombre);
    if (filtros.moduloId)
      searchParams.set("moduloId", filtros.moduloId.toString());
    if (filtros.accionId)
      searchParams.set("accionId", filtros.accionId.toString());
    if (filtros.activo !== undefined)
      searchParams.set("activo", filtros.activo.toString());
    if (filtros.sort) searchParams.set("sort", filtros.sort);

    const url = `${urlBase}/api/v1/permisos${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      sagLog.logError(
        "❌ Error en API permisos:",
        response.status,
        response.statusText,
      );
      sagLog.logError("❌ Texto del error:", errorText);
      throw new Error(`API Error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("❌ Error fetching permisos:", error);
    throw error;
  }
}

// Crear un nuevo permiso
export async function createPermiso(permisoData: PermisoCreateData): Promise<{
  success: boolean;
  data?: Permiso;
  message?: string;
  errors?: any;
}> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL || "";
    const response = await fetch(`${urlBase}/api/v1/permisos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(permisoData),
    });

    const data = await response.json();

    // Si hay error de validación (422), lanzar el error con la estructura correcta
    if (!response.ok) {
      const validationError = {
        status: response.status,
        errores: data.errores || {},
        msg: data.msg || "Error de validación",
      };
      throw validationError;
    }

    return data;
  } catch (error) {
    sagLog.logError("Error creating permiso:", error);
    throw error;
  }
}

// Actualizar un permiso existente
export async function updatePermiso(
  id: number,
  permisoData: PermisoUpdateData,
): Promise<{
  success: boolean;
  data?: Permiso;
  message?: string;
  errors?: any;
}> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL || "";
    const response = await fetch(`${urlBase}/api/v1/permisos/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(permisoData),
    });

    const data = await response.json();

    // Si hay error de validación (422), lanzar el error con la estructura correcta
    if (!response.ok) {
      const validationError = {
        status: response.status,
        errores: data.errores || {},
        msg: data.msg || "Error de validación",
      };
      throw validationError;
    }

    return data;
  } catch (error) {
    sagLog.logError("Error updating permiso:", error);
    throw error;
  }
}

// Eliminar permanentemente un permiso
export async function deactivatePermiso(
  id: number,
): Promise<{ data: Permiso; message: string; success: boolean }> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL || "";
    const response = await fetch(`${urlBase}/api/v1/permisos/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("Error deactivating permiso:", error);
    throw error;
  }
}

// Obtener un permiso específico
export async function getPermiso(
  id: number,
): Promise<{ data: Permiso; message: string; success: boolean }> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL || "";
    const response = await fetch(`${urlBase}/api/v1/permisos/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("Error fetching permiso:", error);
    throw error;
  }
}

// Obtener lista de módulos con paginación y filtros
export async function getModulos(
  filters: ModulosFilters = {},
): Promise<ModulosResponse> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL || "";
    const params = new URLSearchParams();

    if (filters.page) params.append("page", filters.page.toString());
    if (filters.limit) params.append("limit", filters.limit.toString());
    if (filters.nombre) params.append("nombre", filters.nombre);
    if (filters.codigo) params.append("codigo", filters.codigo);
    if (filters.activo !== undefined)
      params.append("activo", filters.activo.toString());
    if (filters.sort) params.append("sort", filters.sort);

    const url = `${urlBase}/api/v1/modulos${params.toString() ? `?${params.toString()}` : ""}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("Error fetching modulos:", error);
    throw error;
  }
}

// Crear un nuevo módulo
export async function createModulo(
  moduloData: ModuloCreateData,
): Promise<{ data: Modulo; message: string; success: boolean }> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL || "";
    const response = await fetch(`${urlBase}/api/v1/modulos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(moduloData),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("Error creating modulo:", error);
    throw error;
  }
}

// Actualizar un módulo existente
export async function updateModulo(
  id: number,
  moduloData: ModuloUpdateData,
): Promise<{ data: Modulo; message: string; success: boolean }> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL || "";
    const response = await fetch(`${urlBase}/api/v1/modulos/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(moduloData),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("Error updating modulo:", error);
    throw error;
  }
}

// Desactivar un módulo (soft delete)
export async function deactivateModulo(
  id: number,
): Promise<{ data: Modulo; message: string; success: boolean }> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL || "";
    const response = await fetch(`${urlBase}/api/v1/modulos/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("Error deactivating modulo:", error);
    throw error;
  }
}

// Obtener un módulo específico
export async function getModulo(
  id: number,
): Promise<{ data: Modulo; message: string; success: boolean }> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL || "";
    const response = await fetch(`${urlBase}/api/v1/modulos/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("Error fetching modulo:", error);
    throw error;
  }
}

// Obtener módulos activos para formularios
export async function getModulosActivos(): Promise<{
  data: Modulo[];
  message: string;
  success: boolean;
}> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL || "";
    const response = await fetch(
      `${urlBase}/api/v1/modulos?activo=true&limit=100`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return {
      data: result.data.data, // Extraer el array de módulos de la respuesta paginada
      message: result.message,
      success: result.success,
    };
  } catch (error) {
    sagLog.logError("Error fetching modulos activos:", error);
    throw error;
  }
}
