import { TiposIdentificacionResponse } from "@/global/interfaces/tipos_identificacion_response";
import { TiposPersonaResponse } from "@/global/interfaces/tipos_persona_response";
import { NacionalidadesResponse } from "@/global/interfaces/nacionalidades_response";
import { CatalogosResponse } from "@/global/interfaces/catalogos_response";
import { getRegiones } from "@/modules/admin/actions/regiones";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://desa-sag-sancionatoriov2-api.apps.nofxqh48.eastus.aroapp.io";

export async function getTiposIdentificacionActivos(): Promise<TiposIdentificacionResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/tipos-identificacion-activos`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error al obtener tipos de identificación activos:", error);
    throw error;
  }
}

export async function getTiposPersonaActivos(): Promise<TiposPersonaResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/tipos-persona-activos`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error al obtener tipos de persona activos:", error);
    throw error;
  }
}

export async function getNacionalidadesActivas(): Promise<NacionalidadesResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/nacionalidades-selectores?activo=true`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error al obtener nacionalidades activas:", error);
    throw error;
  }
}

export async function getCatalogosFormularioDenunciado(): Promise<CatalogosResponse> {
  try {
    const [tiposIdentResponse, tiposPersonaResponse, nacionalidadesResponse, regionesResponse] =
      await Promise.all([
        getTiposIdentificacionActivos(),
        getTiposPersonaActivos(),
        getNacionalidadesActivas(),
        getRegiones()
      ]);

    return {
      tiposIdentificacion: tiposIdentResponse.data,
      tiposPersona: tiposPersonaResponse.data,
      nacionalidades: nacionalidadesResponse.data,
      regiones: regionesResponse.data
    };
  } catch (error) {
    console.error(
      "Error al obtener catálogos del formulario de denunciado:",
      error,
    );
    throw error;
  }
}
