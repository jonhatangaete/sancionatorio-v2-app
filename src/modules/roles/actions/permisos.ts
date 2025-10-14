// Constante para la URL base de la API
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://desa-sag-sancionatoriov2-api.apps.nofxqh48.eastus.aroapp.io";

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

    const url = `${API_BASE_URL}/api/v1/permisos${params.toString() ? `?${params.toString()}` : ""}`;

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
    console.error("Error fetching permisos:", error);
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
    const response = await fetch(`${API_BASE_URL}/api/v1/permisos`, {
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
    console.error("Error creating permiso:", error);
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
    const response = await fetch(`${API_BASE_URL}/api/v1/permisos/${id}`, {
      method: "PUT",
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
    console.error("Error updating permiso:", error);
    throw error;
  }
}

// Desactivar un permiso (soft delete)
export async function deactivatePermiso(
  id: number,
): Promise<{ data: Permiso; message: string; success: boolean }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/permisos/${id}`, {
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
    console.error("Error deactivating permiso:", error);
    throw error;
  }
}

// Obtener un permiso específico
export async function getPermiso(
  id: number,
): Promise<{ data: Permiso; message: string; success: boolean }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/permisos/${id}`, {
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
    console.error("Error fetching permiso:", error);
    throw error;
  }
}

// Obtener permisos agrupados por módulo
export async function getPermisosPorModulo(): Promise<PermisosPorModuloResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/permisos/modulos`, {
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
    console.error("Error fetching permisos por modulo:", error);
    throw error;
  }
}

// Obtener permisos de un rol específico
export async function getPermisosDeRol(
  rolId: number,
): Promise<PermisosRolResponse> {
  try {
    console.log("Obteniendo permisos para rol:", rolId);
    const response = await fetch(
      `${API_BASE_URL}/api/v1/roles/${rolId}/permisos`,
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
    console.log("Respuesta de permisos de rol:", data);
    return data;
  } catch (error) {
    console.error("Error fetching permisos de rol:", error);
    throw error;
  }
}

// Asignar permisos a un rol
export async function asignarPermisosARol(
  rolId: number,
  permisosData: { permisos: { permisoId: number; concedido: boolean }[] },
): Promise<PermisosRolResponse> {
  try {
    console.log("Enviando datos:", { rolId, permisosData });

    const response = await fetch(
      `${API_BASE_URL}/api/v1/roles/${rolId}/permisos`,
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
    console.error("Error asignando permisos a rol:", error);
    throw error;
  }
}
