"use server"
import { getEnvHeader } from "@/global/services/consulActions";

// Definición de tipos para Rol
export interface Rol {
  id: number;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface RolesResponse {
  data: Rol[];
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

export interface RolesFilters {
  page?: number;
  limit?: number;
  nombre?: string;
  activo?: boolean;
  sort?: string;
}

// Obtener lista de roles con paginación y filtros
export async function getRoles(
  filters: RolesFilters = {},
): Promise<RolesResponse> {
  try {
    const params = new URLSearchParams();

    if (filters.page) params.append("page", filters.page.toString());
    if (filters.limit) params.append("limit", filters.limit.toString());
    if (filters.nombre && filters.nombre.trim() !== "")
      params.append("nombre", filters.nombre.trim());
    if (filters.activo !== undefined)
      params.append("activo", filters.activo.toString());
    if (filters.sort && typeof filters.sort === "string")
      params.append("sort", filters.sort);

    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;
    const url = `${urlBase}/api/v1/roles${params.toString() ? `?${params.toString()}` : ""}`;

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

    // La API devuelve la estructura directamente, sin envolver en un objeto adicional
    return {
      data: data.data || [],
      meta: data.meta,
      message: "Roles obtenidos correctamente",
      success: true,
    };
  } catch (error) {
    throw error;
  }
}

// Crear un nuevo rol
export async function createRol(rolData: {
  nombre: string;
  descripcion?: string;
  activo?: boolean;
}): Promise<{ data: Rol; message: string; success: boolean }> {
  try {
    // Validación de límite de caracteres para el nombre del rol
    if (rolData.nombre.length > 150) {
      throw new Error("El nombre del rol no puede exceder los 150 caracteres.");
    }
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;
    const response = await fetch(`${urlBase}/api/v1/roles`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(rolData),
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
    throw error;
  }
}

// Actualizar un rol existente
export async function updateRol(
  id: number,
  rolData: { nombre?: string; descripcion?: string; activo?: boolean },
): Promise<{ data: Rol; message: string; success: boolean }> {
  try {
    // Validación de límite de caracteres para el nombre del rol si se está actualizando
    if (rolData.nombre && rolData.nombre.length > 150) {
      throw new Error("El nombre del rol no puede exceder los 150 caracteres.");
    }
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;
    const response = await fetch(`${urlBase}/api/v1/roles/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(rolData),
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
    throw error;
  }
}

// Eliminar un rol
export async function deleteRol(
  id: number,
): Promise<{ data: Rol; message: string; success: boolean }> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;
    const response = await fetch(`${urlBase}/api/v1/roles/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Error al eliminar rol");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    throw error;
  }
}

// Obtener un rol específico
export async function getRol(
  id: number,
): Promise<{ data: Rol; message: string; success: boolean }> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_URL;
    const response = await fetch(`${urlBase}/api/v1/roles/${id}`, {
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
    throw error;
  }
}