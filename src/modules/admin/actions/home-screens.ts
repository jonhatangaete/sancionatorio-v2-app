const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://b9eefe9c-e29f-4dc3-8c1b-29815358c6e7-00-3lm9nzt8ptui3.kirk.replit.dev';


export interface HomeScreen {
  id: number;
  nombre_pantalla: string;
  version: string;
  imagen_principal?: string;
  descripcion_principal?: string;
  enlaces: Array<{ titulo: string; enlace: string }>;
  noticias: Array<{
    titulo: string;
    descripcion: string;
    imagen?: string;
    fecha: string;
  }>;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export interface HomeScreensResponse {
  data: HomeScreen[];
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

export interface CreateHomeScreenData {
  nombrePantalla: string;
  imagenPrincipal?: string;
  descripcionPrincipal?: string;
  enlaces?: Array<{ titulo: string; enlace: string }>;
  noticias?: Array<{
    titulo: string;
    descripcion: string;
    imagen?: string;
    fecha: string;
  }>;
  activo?: boolean;
}

export interface UpdateHomeScreenData {
  nombrePantalla?: string;
  imagenPrincipal?: string;
  descripcionPrincipal?: string;
  enlaces?: Array<{ titulo: string; enlace: string }>;
  noticias?: Array<{
    titulo: string;
    descripcion: string;
    imagen?: string;
    fecha: string;
  }>;
  activo?: boolean;
}

export interface HomeScreensFilters {
  page?: number;
  limit?: number;
  nombrePantalla?: string;
  activo?: boolean;
  sort?: string;
}

// Obtener todas las pantallas
export async function getHomeScreens(
  filters?: HomeScreensFilters,
): Promise<HomeScreensResponse> {
  try {
    console.log("=== FRONTEND: getHomeScreens ===");
    console.log("Filtros recibidos:", filters);

    const params = new URLSearchParams();

    if (filters?.nombrePantalla) {
      params.append("nombrePantalla", filters.nombrePantalla);
    }
    if (filters?.activo !== undefined) {
      params.append("activo", filters.activo.toString());
    }
    if (filters?.page) {
      params.append("page", filters.page.toString());
    }
    if (filters?.limit) {
      params.append("limit", filters.limit.toString());
    }
    if (filters?.sort) {
      params.append("sort", filters.sort);
    }

    const url = `${API_BASE_URL}/api/v1/home-screens${params.toString() ? `?${params.toString()}` : ""}`;
    console.log("URL de la petición:", url);
    console.log("API_BASE_URL:", API_BASE_URL);

    console.log("Realizando petición fetch...");
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log("Respuesta recibida:", {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
      headers: Object.fromEntries(response.headers.entries()),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error en respuesta HTTP:", {
        status: response.status,
        statusText: response.statusText,
        errorData,
      });
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    console.log("Parseando respuesta JSON...");
    const data = await response.json();
    console.log("Datos recibidos:", {
      success: data.success,
      message: data.message,
      dataCount: data.data?.length || 0,
      meta: data.meta,
    });

    return data;
  } catch (error) {
    console.error("=== ERROR EN getHomeScreens FRONTEND ===");
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    console.error("Error completo:", error);
    throw error;
  }
}

// Obtener pantalla activa
export async function getActiveHomeScreen(): Promise<{
  data: HomeScreen;
  message: string;
  success: boolean;
}> {
  try {
    console.log('=== FRONTEND: getActiveHomeScreen ===');
    console.log(API_BASE_URL)
    const response = await fetch(`${API_BASE_URL}/api/v1/home-screens/active`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log("Respuesta recibida:", {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
      headers: Object.fromEntries(response.headers.entries()),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error en respuesta HTTP:", {
        status: response.status,
        statusText: response.statusText,
        errorData,
      });
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    const data = await response.json();
    console.log("Datos recibidos:", {
      success: data.success,
      message: data.message,
      data: data.data ? "..." : null,
    });
    return data;
  } catch (error) {
    console.error("=== ERROR EN getActiveHomeScreen FRONTEND ===");
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    console.error("Error completo:", error);
    throw error;
  }
}

// Crear pantalla
export async function createHomeScreen(
  data: CreateHomeScreenData,
): Promise<{ data: HomeScreen; message: string; success: boolean }> {
  try {
    console.log("=== FRONTEND: createHomeScreen ===");
    console.log("Datos a enviar:", data);
    const response = await fetch(`${API_BASE_URL}/api/v1/home-screens`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    console.log("Respuesta recibida:", {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
      headers: Object.fromEntries(response.headers.entries()),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error en respuesta HTTP:", {
        status: response.status,
        statusText: response.statusText,
        errorData,
      });

      // Si es un error 422 (validación), crear un mensaje más detallado
      if (response.status === 422 && errorData.errors) {
        let detailedMessage = "Errores de validación:\n";
        Object.entries(errorData.errors).forEach(
          ([field, messages]: [string, any]) => {
            if (Array.isArray(messages)) {
              messages.forEach((message) => {
                detailedMessage += `- ${field}: ${message}\n`;
              });
            } else {
              detailedMessage += `- ${field}: ${messages}\n`;
            }
          },
        );
        throw new Error(detailedMessage);
      }

      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    const result = await response.json();
    console.log("Datos recibidos:", {
      success: result.success,
      message: result.message,
      data: result.data ? "..." : null,
    });
    return result;
  } catch (error) {
    console.error("=== ERROR EN createHomeScreen FRONTEND ===");
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    console.error("Error completo:", error);
    throw error;
  }
}

// Actualizar pantalla
export async function updateHomeScreen(
  id: number,
  data: UpdateHomeScreenData,
): Promise<{ data: HomeScreen; message: string; success: boolean }> {
  try {
    console.log(`=== FRONTEND: updateHomeScreen (ID: ${id}) ===`);
    console.log("Datos a enviar:", data);
    const response = await fetch(`${API_BASE_URL}/api/v1/home-screens/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    console.log("Respuesta recibida:", {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
      headers: Object.fromEntries(response.headers.entries()),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error en respuesta HTTP:", {
        status: response.status,
        statusText: response.statusText,
        errorData,
      });

      // Si es un error 422 (validación), crear un mensaje más detallado
      if (response.status === 422 && errorData.errors) {
        let detailedMessage = "Errores de validación:\n";
        Object.entries(errorData.errors).forEach(
          ([field, messages]: [string, any]) => {
            if (Array.isArray(messages)) {
              messages.forEach((message) => {
                detailedMessage += `- ${field}: ${message}\n`;
              });
            } else {
              detailedMessage += `- ${field}: ${messages}\n`;
            }
          },
        );
        throw new Error(detailedMessage);
      }

      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    const result = await response.json();
    console.log("✅ Home screen actualizado exitosamente:", result);

    return result;
  } catch (error) {
    console.error("❌ Error al actualizar home screen:", error);

    // Si es un error de validación (422), lanzar el error con la estructura correcta
    if (error.status === 422 && error.errors) {
      const validationError = {
        status: error.status,
        errores: error.errors || {},
        msg: error.message || "Error de validación en los datos enviados",
      };
      throw validationError;
    }

    throw error;
  }
}

// Eliminar pantalla
export async function deleteHomeScreen(
  id: number,
): Promise<{ data: HomeScreen; message: string; success: boolean }> {
  try {
    console.log(`=== FRONTEND: deleteHomeScreen (ID: ${id}) ===`);
    const response = await fetch(`${API_BASE_URL}/api/v1/home-screens/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log("Respuesta recibida:", {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
      headers: Object.fromEntries(response.headers.entries()),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error en respuesta HTTP:", {
        status: response.status,
        statusText: response.statusText,
        errorData,
      });
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    const data = await response.json();
    console.log("Datos recibidos:", {
      success: data.success,
      message: data.message,
      data: data.data ? "..." : null,
    });
    return data;
  } catch (error) {
    console.error(`=== ERROR EN deleteHomeScreen FRONTEND (ID: ${id}) ===`);
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    console.error("Error completo:", error);
    throw error;
  }
}

// Activar pantalla
export async function activateHomeScreen(
  id: number,
): Promise<{ data: HomeScreen; message: string; success: boolean }> {
  try {
    console.log(`=== FRONTEND: activateHomeScreen (ID: ${id}) ===`);
    const response = await fetch(
      `${API_BASE_URL}/api/v1/home-screens/${id}/activate`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    console.log("Respuesta recibida:", {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
      headers: Object.fromEntries(response.headers.entries()),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error en respuesta HTTP:", {
        status: response.status,
        statusText: response.statusText,
        errorData,
      });
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    const data = await response.json();
    console.log("Datos recibidos:", {
      success: data.success,
      message: data.message,
      data: data.data ? "..." : null,
    });
    return data;
  } catch (error) {
    console.error(`=== ERROR EN activateHomeScreen FRONTEND (ID: ${id}) ===`);
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    console.error("Error completo:", error);
    throw error;
  }
}

// Obtener una pantalla específica
export async function getHomeScreen(
  id: number,
): Promise<{ data: HomeScreen; message: string; success: boolean }> {
  try {
    console.log(`=== FRONTEND: getHomeScreen (ID: ${id}) ===`);
    const response = await fetch(`${API_BASE_URL}/api/v1/home-screens/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log("Respuesta recibida:", {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
      headers: Object.fromEntries(response.headers.entries()),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error en respuesta HTTP:", {
        status: response.status,
        statusText: response.statusText,
        errorData,
      });
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    const data = await response.json();
    console.log("Datos recibidos:", {
      success: data.success,
      message: data.message,
      data: data.data ? "..." : null,
    });
    return data;
  } catch (error) {
    console.error(`=== ERROR EN getHomeScreen FRONTEND (ID: ${id}) ===`);
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    console.error("Error completo:", error);
    throw error;
  }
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

    // Si es un error de validación (422), procesar correctamente la estructura
    if (response.status === 422) {
      const validationErrors: Record<string, string> = {};

      // Si hay errores en la respuesta
      if (data.errores && Array.isArray(data.errores)) {
        data.errores.forEach((error: any) => {
          if (error.field && error.message) {
            // Convertir campos anidados como "noticias.0.descripcion" a formato amigable
            const fieldName = error.field.replace(/\.\d+\./, ".");
            const friendlyFieldName = fieldName
              .replace("noticias.descripcion", "descripción de la noticia")
              .replace("enlaces.titulo", "título del enlace")
              .replace("enlaces.enlace", "enlace")
              .replace("nombre_pantalla", "nombre de la pantalla");

            validationErrors[error.field] =
              `${friendlyFieldName}: ${error.message}`;
          }
        });
      }

      const validationError = {
        status: response.status,
        errores: validationErrors,
        errors: data.errores, // Mantener estructura original también
        msg: data.msg || "Error de validación en los datos enviados",
      };
      throw validationError;
    }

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
