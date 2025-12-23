"use server"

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
  modulo: string;
  accion: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  concedido?: boolean;
}

export interface PermisosResponse {
  data: Permiso[];
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  message: string;
  success: boolean;
}

export interface PermisosPorModuloResponse {
  data: { [modulo: string]: Permiso[] };
  message: string;
  success: boolean;
}

export interface PermisosRolResponse {
  data: {
    rol: {
      id: number;
      nombre: string;
      descripcion: string | null;
      activo: boolean;
      createdAt: string;
      updatedAt: string;
      permisos: any[];
    };
    permisos: Permiso[];
  };
  message: string;
  success: boolean;
}

export interface PermisosFilters {
  page?: number;
  limit?: number;
  nombre?: string;
  modulo?: string;
  accion?: string;
  activo?: boolean;
  sort?: string;
}

// Obtener lista de permisos con paginación y filtros
export async function getPermisos(
  filters: PermisosFilters = {},
): Promise<PermisosResponse> {
  try {
    const params = new URLSearchParams();

    if (filters.page) params.append("page", filters.page.toString());
    if (filters.limit) params.append("limit", filters.limit.toString());
    if (filters.nombre) params.append("nombre", filters.nombre);
    if (filters.modulo) params.append("modulo", filters.modulo);
    if (filters.accion) params.append("accion", filters.accion);
    if (filters.activo !== undefined)
      params.append("activo", filters.activo.toString());
    if (filters.sort) params.append("sort", filters.sort);
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;
    const url = `${urlBase}/api/v1/permisos${params.toString() ? `?${params.toString()}` : ""}`;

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
    sagLog.logError("Error obteniendo los permisos:", error);
    throw error;
  }
}

// Crear un nuevo permiso
export async function createPermiso(permisoData: {
  nombre: string;
  descripcion?: string;
  codigo: string;
  modulo: string;
  accion: string;
  activo?: boolean;
}): Promise<{ data: Permiso; message: string; success: boolean }> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;
    const response = await fetch(`${urlBase}/api/v1/permisos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(permisoData),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("Error creando el permiso:", error);
    throw error;
  }
}

// Actualizar un permiso existente
export async function updatePermiso(
  id: number,
  permisoData: {
    nombre?: string;
    descripcion?: string;
    codigo?: string;
    modulo?: string;
    accion?: string;
    activo?: boolean;
  },
): Promise<{ data: Permiso; message: string; success: boolean }> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;
    const response = await fetch(
      `${urlBase}/api/v1/permisos/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(permisoData),
      },
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("Error actualizando permiso:", error);
    throw error;
  }
}

// Desactivar un permiso (soft delete)
export async function deactivatePermiso(
  id: number,
): Promise<{ data: Permiso; message: string; success: boolean }> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;
    const response = await fetch(
      `${urlBase}/api/v1/permisos/${id}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("Error desactivando el permiso:", error);
    throw error;
  }
}

// Obtener un permiso específico
export async function getPermiso(
  id: number,
): Promise<{ data: Permiso; message: string; success: boolean }> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;
    const response = await fetch(
      `${urlBase}/api/v1/permisos/${id}`,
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

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("Error fetching permiso:", error);
    throw error;
  }
}

// Obtener permisos agrupados por módulo
export async function getPermisosPorModulo(): Promise<PermisosPorModuloResponse> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;
    const response = await fetch(
      `${urlBase}/api/v1/permisos/modulos`,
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

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("Error fetching permisos por modulo:", error);
    throw error;
  }
}

// Obtener permisos de un rol específico
export async function getPermisosDeRol(
  rolId: number,
): Promise<PermisosRolResponse> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;
    const response = await fetch(
      `${urlBase}/api/v1/roles/${rolId}/permisos`,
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

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("Error fetching permisos de rol:", error);
    throw error;
  }
}

// Asignar permisos a un rol
export async function asignarPermisosARol(
  rolId: number,
  permisosData: { permisos: { permisoId: number; concedido: boolean }[] },
): Promise<PermisosRolResponse> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;
    const response = await fetch(
      `${urlBase}/api/v1/roles/${rolId}/permisos`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(permisosData),
      },
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    sagLog.logError("Error asignando permisos a rol:", error);
    throw error;
  }
}
