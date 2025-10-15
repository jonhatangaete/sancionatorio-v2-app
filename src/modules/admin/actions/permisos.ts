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

    const url = `${API_BASE_URL}/api/v1/permisos${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;
    console.log("🔗 URL construida para permisos:", url);
    console.log("🔍 Filtros enviados:", filtros);

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    console.log("📡 Status de respuesta permisos:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        "❌ Error en API permisos:",
        response.status,
        response.statusText,
      );
      console.error("❌ Texto del error:", errorText);
      throw new Error(`API Error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log("✅ Respuesta de permisos:", data);
    return data;
  } catch (error) {
    console.error("❌ Error fetching permisos:", error);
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
    console.log(
      "🔗 URL para crear permiso:",
      `${API_BASE_URL}/api/v1/permisos`,
    );
    console.log("📤 Datos enviados:", permisoData);

    const response = await fetch(`${API_BASE_URL}/api/v1/permisos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(permisoData),
    });

    console.log("📡 Status de respuesta crear:", response.status);
    console.log(
      "📡 Headers de respuesta:",
      Object.fromEntries(response.headers.entries()),
    );

    const data = await response.json();
    console.log("📦 Respuesta completa crear:", data);

    // Si hay error de validación (422), lanzar el error con la estructura correcta
    if (!response.ok) {
      console.log("🚨 Error de validación detectado:", data);
      const validationError = {
        status: response.status,
        errores: data.errores || {},
        msg: data.msg || "Error de validación",
      };
      throw validationError;
    }

    return data;
  } catch (error) {
    console.error("Error creating permiso:", error);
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
    console.log(
      "🔗 URL para actualizar permiso:",
      `${API_BASE_URL}/api/v1/permisos/${id}`,
    );
    console.log("📤 Datos enviados:", permisoData);

    const response = await fetch(`${API_BASE_URL}/api/v1/permisos/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(permisoData),
    });

    console.log("📡 Status de respuesta actualizar:", response.status);
    const data = await response.json();
    console.log("📦 Respuesta completa actualizar:", data);

    // Si hay error de validación (422), lanzar el error con la estructura correcta
    if (!response.ok) {
      console.log("🚨 Error de validación detectado:", data);
      const validationError = {
        status: response.status,
        errores: data.errores || {},
        msg: data.msg || "Error de validación",
      };
      throw validationError;
    }

    return data;
  } catch (error) {
    console.error("Error updating permiso:", error);
    throw error;
  }
}

// Eliminar permanentemente un permiso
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

// Obtener lista de módulos con paginación y filtros
export async function getModulos(
  filters: ModulosFilters = {},
): Promise<ModulosResponse> {
  try {
    const params = new URLSearchParams();

    if (filters.page) params.append("page", filters.page.toString());
    if (filters.limit) params.append("limit", filters.limit.toString());
    if (filters.nombre) params.append("nombre", filters.nombre);
    if (filters.codigo) params.append("codigo", filters.codigo);
    if (filters.activo !== undefined)
      params.append("activo", filters.activo.toString());
    if (filters.sort) params.append("sort", filters.sort);

    const url = `${API_BASE_URL}/api/v1/modulos${params.toString() ? `?${params.toString()}` : ""}`;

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
    console.error("Error fetching modulos:", error);
    throw error;
  }
}

// Crear un nuevo módulo
export async function createModulo(
  moduloData: ModuloCreateData,
): Promise<{ data: Modulo; message: string; success: boolean }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/modulos`, {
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
    console.error("Error creating modulo:", error);
    throw error;
  }
}

// Actualizar un módulo existente
export async function updateModulo(
  id: number,
  moduloData: ModuloUpdateData,
): Promise<{ data: Modulo; message: string; success: boolean }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/modulos/${id}`, {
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
    console.error("Error updating modulo:", error);
    throw error;
  }
}

// Desactivar un módulo (soft delete)
export async function deactivateModulo(
  id: number,
): Promise<{ data: Modulo; message: string; success: boolean }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/modulos/${id}`, {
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
    console.error("Error deactivating modulo:", error);
    throw error;
  }
}

// Obtener un módulo específico
export async function getModulo(
  id: number,
): Promise<{ data: Modulo; message: string; success: boolean }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/modulos/${id}`, {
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
    console.error("Error fetching modulo:", error);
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
    const response = await fetch(
      `${API_BASE_URL}/api/v1/modulos?activo=true&limit=100`,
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
    console.error("Error fetching modulos activos:", error);
    throw error;
  }
}