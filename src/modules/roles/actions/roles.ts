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
    const url = `${consul?.envToObtain}/api/v1/roles${params.toString() ? `?${params.toString()}` : ""}`;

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
    console.error("Error fetching roles:", error);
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
    const response = await fetch(`${consul?.envToObtain}/api/v1/roles`, {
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
    console.error("Error creating rol:", error);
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
    const response = await fetch(`${consul?.envToObtain}/api/v1/roles/${id}`, {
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
    console.error("Error updating rol:", error);
    throw error;
  }
}

// Eliminar un rol
export async function deleteRol(
  id: number,
): Promise<{ data: Rol; message: string; success: boolean }> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const response = await fetch(`${consul?.envToObtain}/api/v1/roles/${id}`, {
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
    console.error("Error deleting rol:", error);
    throw error;
  }
}

// Obtener un rol específico
export async function getRol(
  id: number,
): Promise<{ data: Rol; message: string; success: boolean }> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const response = await fetch(`${consul?.envToObtain}/api/v1/roles/${id}`, {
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
    console.error("Error fetching rol:", error);
    throw error;
  }
}

// **Nota**: Las siguientes funciones (asignar/quitar permisos y la vista de permisos) no están en el código original proporcionado,
// por lo que las modificaciones solicitadas para ellas (limitar caracteres, no permitir gestión en roles inactivos,
// mensaje de confirmación, eliminar botón actualizar) no se pueden implementar directamente en este archivo.
// Se asume que estas funcionalidades se encuentran en otros archivos del proyecto.

/*
Ejemplo de cómo se podrían implementar las validaciones y mensajes en el frontend:

// --- En la vista de creación/edición de roles ---
// Al crear o actualizar un rol:
const handleSaveRol = async () => {
  try {
    if (nombreRol.length > 150) {
      alert('El nombre del rol no puede exceder los 150 caracteres.');
      return;
    }
    if (isEditing) {
      await updateRol(rolId, { nombre: nombreRol, descripcion: descripcionRol, activo: estadoRol });
      alert('Rol actualizado exitosamente.');
    } else {
      await createRol({ nombre: nombreRol, descripcion: descripcionRol, activo: estadoRol });
      alert('Rol creado exitosamente.');
    }
    // ... recargar lista de roles o redirigir
  } catch (error) {
    alert(`Error: ${error.message}`);
  }
};

// --- En la vista de gestión de permisos de un rol ---
// Antes de permitir asignar/quitar permisos, verificar si el rol está activo
const handlePermissionManagement = async (rolId: number, permissionId: number, action: 'assign' | 'remove') => {
  try {
    const rol = await getRol(rolId); // Suponiendo que getRol trae la información completa del rol
    if (!rol.data.activo) {
      alert('No se pueden gestionar permisos de un rol inactivo.');
      return;
    }
    if (action === 'assign') {
      // Lógica para asignar permiso, y mostrar mensaje de éxito
      await assignPermission(rolId, permissionId);
      alert('Permiso asignado exitosamente.');
    } else {
      // Lógica para quitar permiso, y mostrar mensaje de éxito
      await removePermission(rolId, permissionId);
      alert('Permiso quitado exitosamente.');
    }
  } catch (error) {
    alert(`Error: ${error.message}`);
  }
};

// --- En la vista de permisos, eliminar el botón "Actualizar" ---
// Simplemente no incluir el botón de actualizar en el JSX de la vista de permisos.
// Si la intención era que la acción de "guardar" en la gestión de permisos
// se confirmara con un mensaje, esa lógica estaría dentro del handler de guardado.
*/
