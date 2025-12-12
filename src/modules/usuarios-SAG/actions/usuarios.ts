"use server"
import { getEnvHeader } from "@/global/services/consulActions";
import {
    User,
    UsersResponse,
    CreateUserRequest,
    QueryParams,
    BulkUpdateRequest,
    RegionsResponse,
    CreateUserSAGRequest,
    UserSAGByEmailResponse,
  } from "../types";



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


export async function getUsuariosSAG(filters: any): Promise<any> {
    try {
        const params = new URLSearchParams();
        const consul = await getEnvHeader("API_BASE_URL");
        console.log("CONSUL: ", consul);
        const url = consul?.envToObtain ?? process.env.API_BASE_URL;
        console.log(process.env.API_BASE_URL)
        const response = await fetch(`${url}/api/v1/usuarios-sag?${params.toString()}`, {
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
        throw error;
    }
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
    const url = `${consul?.envToObtain}/api/v1/permisos${params.toString() ? `?${params.toString()}` : ""}`;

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
    const consul = await getEnvHeader("API_BASE_URL");
    const response = await fetch(`${consul}/api/v1/permisos`, {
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
    const consul = await getEnvHeader("API_BASE_URL");
    const response = await fetch(
      `${consul?.envToObtain}/api/v1/permisos/${id}`,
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
    console.error("Error updating permiso:", error);
    throw error;
  }
}

// Desactivar un permiso (soft delete)
export async function deactivatePermiso(
  id: number,
): Promise<{ data: Permiso; message: string; success: boolean }> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
    const response = await fetch(
      `${url}/api/v1/permisos/${id}`,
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
    console.error("Error deactivating permiso:", error);
    throw error;
  }
}

// Obtener un permiso específico
export async function getPermiso(
  id: number,
): Promise<{ data: Permiso; message: string; success: boolean }> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
    const response = await fetch(
      `${url}/api/v1/permisos/${id}`,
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
    console.error("Error fetching permiso:", error);
    throw error;
  }
}

// Obtener permisos agrupados por módulo
export async function getPermisosPorModulo(): Promise<PermisosPorModuloResponse> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
    const response = await fetch(
      `${url}/api/v1/permisos/modulos`,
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
    console.error("Error fetching permisos por modulo:", error);
    throw error;
  }
}

// Obtener permisos de un rol específico
export async function getPermisosDeRol(
  rolId: number,
): Promise<PermisosRolResponse> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
    const response = await fetch(
      `${url}/api/v1/roles/${rolId}/permisos`,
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
    const consul = await getEnvHeader("API_BASE_URL");
    const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
    const response = await fetch(
      `${url}/api/v1/roles/${rolId}/permisos`,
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


export async function fetchApi<T>(
    url: string,
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    try {
      console.log(
        "Making request to:",
        `${url}${endpoint}`,
      );
      console.log("Headers:", options.headers);
      console.log("Options:", options);
      const response = await fetch(`${url}${endpoint}`, {
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
        ...options,
      });
      
      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        
        try {
          const errorText = await response.text();
          console.log("API Error Response:", errorText);
          
          try {
            const errorJson = JSON.parse(errorText);
            errorMessage = errorJson.error || errorJson.message || errorMessage;
          } catch {
            errorMessage = errorText || errorMessage;
          }
        } catch {
          // Si no podemos leer el error, usar el mensaje genérico
        }
        
        console.error("API returned error:", errorMessage);
        throw new Error(errorMessage);
      }
      
      // Parsear como JSON para respuestas exitosas
      try {
        const responseText = await response.text();
        return responseText ? JSON.parse(responseText) : null;
      } catch (parseError) {
        console.error("JSON parse error:", parseError);
        throw new Error("Invalid JSON response from server");
      }
    } catch (error) {
      if (error instanceof TypeError && error.message.includes("fetch")) {
        throw new Error(
          "No se pudo conectar con el servidor. Verifica que la API esté funcionando.",
        );
      }
      console.error("Fetch error:", error);
      throw error;
    }
  }
  
  export async function getUsers(params: QueryParams = {}): Promise<UsersResponse> {
      const searchParams = new URLSearchParams();
      
      console.log("Fetching users with params:");
      console.log(params);
      
      // Asegurar valores por defecto
      const defaultParams = {
        page: 1,
        limit: 10,
        ...params
      };
      
      Object.entries(defaultParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          // Validar valores numéricos
          if (key === 'page' || key === 'limit' || key === 'perfilId') {
            const numValue = Number(value);
            if (!isNaN(numValue) && numValue > 0) {
              console.log(`Adding param ${key}=${numValue}`);
              searchParams.append(key, String(numValue));
            } else {
              console.warn(`Invalid numeric value for ${key}:`, value);
            }
          } else {
            searchParams.append(key, String(value));
          }
        }
      });
  
      const query = searchParams.toString();
      console.log("Final query string:", query);
      const consul = await getEnvHeader("API_BASE_URL");
      const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
      return fetchApi<UsersResponse>(url, `/api/v1/funcionarios/sag${query ? `?${query}` : ""}`);
}

export async function getUser(id: number): Promise<User> {
  const consul = await getEnvHeader("API_BASE_URL");
  const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
  return fetchApi<User>(url, `/users/${id}`)
}

export async function createUser(data: CreateUserSAGRequest): Promise<User> {
  const consul = await getEnvHeader("API_BASE_URL");
  const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
  return fetchApi<User>(url, "/api/v1/funcionario", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

export async function updateUser(
    id: number,
    data: Partial<CreateUserSAGRequest>,
  ): Promise<User> {
    const consul = await getEnvHeader('API_BASE_URL')
    const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? ""
    console.log("Updating user with ID:", id);
    return fetchApi<User>(url, `/api/v1/funcionario/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

export async function deleteUser(id: number): Promise<User> {
  const consul = await getEnvHeader('API_BASE_URL')
  const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? ""
  return fetchApi<User>(url, `/users/${id}`, {
    method: "DELETE",
  });
}

export async function toggleUserActive(id: number): Promise<{ message: string; user: User }> {
  try {
    const consul = await getEnvHeader('API_BASE_URL');
    const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? ''
    const result = await fetchApi<{ message: string; user: User }>(
      url,
      `/api/v1/funcionarios/sag/toggle-status/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
      },
    );
    return result;
  } catch (error: any) {
    console.error("Error toggling user active status:", error);
    // Re-throw with a more specific error message
    if (error.message.includes("fetch")) {
      throw new Error(
        "No se pudo conectar con el servidor. Verifica que la API esté funcionando.",
      );
    }
    throw error;
  }
}

export async function bulkUpdateUsers(
  data: BulkUpdateRequest,
): Promise<{ message: string; updated: number }> {
  const consul = await getEnvHeader("API_BASE_URL");
  const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? ""
  return fetchApi<{ message: string; updated: number }>(
    url,
    "/api/v1/funcionarios/sag/bulk-update",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
  );
}

export async function getRegions(): Promise<RegionsResponse> {
    try {
      const consul = await getEnvHeader("NEXT_PUBLIC_API_BASE_REGIONES_URL");
      const url = consul?.envToObtain ?? process.env.NEXT_PUBLIC_API_BASE_REGIONES_URL ?? ""

      const response = await fetch(
        `${url}/api/v2/regiones`,
      );

      if (!response.ok) {
        throw new Error(`Error al obtener regiones: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching regions:", error);
      throw new Error("No se pudieron cargar las regiones");
    }
  }


  // Validar RUT chileno
export async function validateRut(rut: string): boolean {
    const cleanRut = rut.replace(/\./g, "").replace("-", "").toUpperCase();
    if (cleanRut.length < 8 || cleanRut.length > 9) return false;

    const body = cleanRut.slice(0, -1);
    const dv = cleanRut.slice(-1);

    if (!/^\d+$/.test(body)) return false;

    let sum = 0;
    let multiplier = 2;

    for (let i = body.length - 1; i >= 0; i--) {
      sum += parseInt(body[i]) * multiplier;
      multiplier = multiplier === 7 ? 2 : multiplier + 1;
    }

    const remainder = sum % 11;
    const calculatedDv =
      remainder < 2
        ? remainder.toString()
        : remainder === 10
          ? "K"
          : (11 - remainder).toString();

    return dv === calculatedDv;
  }

  // Formatear RUT
export async function formatRut(rut: string): string {
    const cleanRut = rut.replace(/\./g, "").replace("-", "").toUpperCase();
    if (cleanRut.length < 8) return rut;

    const body = cleanRut.slice(0, -1);
    const dv = cleanRut.slice(-1);

    // Agregar puntos cada tres dígitos
    const formattedBody = body.replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.");

    return `${formattedBody}-${dv}`;
  }

  // Exportar usuarios a Excel
  export async function exportToExcel(params: QueryParams = {}): Promise<Blob> {
    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, String(value));
      }
    });

    const query = searchParams.toString();

    try {
      const consul = await getEnvHeader("API_BASE_URL");
      const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
      const response = await fetch(
        `${url}/users/export/excel${query ? `?${query}` : ""}`,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (!response.ok) {
        throw new Error(`Error al exportar: ${response.status}`);
      }

      return await response.blob();
    } catch (error) {
      console.error("Error exporting to Excel:", error);
      throw new Error("No se pudo exportar la información a Excel");
    }
  }

  // Exportar usuarios a CSV
  export async function exportToCSV(params: QueryParams = {}): Promise<Blob> {
    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, String(value));
      }
    });

    const query = searchParams.toString();

    try {
      const consul = await getEnvHeader("API_BASE_URL");
      const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
      const response = await fetch(
        `${url}/users/export/csv${query ? `?${query}` : ""}`,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (!response.ok) {
        throw new Error(`Error al exportar: ${response.status}`);
      }

      return await response.blob();
    } catch (error) {
      console.error("Error exporting to CSV:", error);
      throw new Error("No se pudo exportar la información a CSV");
    }
  }

  // Exportar usuarios a PDF
  export async function exportToPDF(params: QueryParams = {}): Promise<Blob> {
    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, String(value));
      }
    });

    const query = searchParams.toString();

    try {
      const consul = await getEnvHeader("API_BASE_URL");
      const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? ""
      const response = await fetch(
        `${url}/users/export/pdf${query ? `?${query}` : ""}`,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (!response.ok) {
        throw new Error(`Error al exportar: ${response.status}`);
      }

      return await response.blob();
    } catch (error) {
      console.error("Error exporting to PDF:", error);
      throw new Error("No se pudo exportar la información a PDF");
    }
  }

export async function getFuncionarioById(id: number): Promise<any> {
  const consul = await getEnvHeader("API_BASE_URL");
  const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
  return fetchApi<UserSAGByEmailResponse>(url, `/api/v1/funcionarios/sag/${id}`)
}

export async function getFuncionarioByEmail(email: string): Promise<UserSAGByEmailResponse> {
  const consul = await getEnvHeader("API_BASE_URL");
  const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
  return fetchApi<UserSAGByEmailResponse>(url, `/api/v1/funcionarios?email=${email}`)
}

export async function getFuncionarioByEmailUnformatted(email: string): Promise<any> {
  const consul = await getEnvHeader("API_BASE_URL");
  const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
  return fetchApi<UserSAGByEmailResponse>(url, `/api/v1/funcionarios/sag/unformatted/${email}`)
}

export async function getRolesFuncionario(personaId: number): Promise<UserSAGByEmailResponse> {
  const consul = await getEnvHeader("API_BASE_URL");
  const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
  console.log(url)
  return fetchApi<UserSAGByEmailResponse>(url, `/api/v1/funcionarios?personaId=${personaId}`)
}

export async function getRolesFuncionarioDB(personaId: number): Promise<any> {
  const consul = await getEnvHeader("API_BASE_URL");
  const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
  return fetchApi<any>(url, `/api/v1/funcionarios/roles-funcionario?personaId=${personaId}`)
}

export async function getRoles() {
  const consul = await getEnvHeader("API_BASE_URL");
  const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
  return fetchApi<any>(url, `/api/v1/roles`)
}

  