import { TiposIdentificacionResponse } from "@/global/interfaces/tipos_identificacion_response";
import { TiposPersonaResponse } from "@/global/interfaces/tipos_persona_response";
import { NacionalidadesResponse } from "@/global/interfaces/nacionalidades_response";
import { CatalogosResponse } from "@/global/interfaces/catalogos_response";
import { getRegiones } from "@/modules/admin/actions/regiones";
import { getEnvHeader } from "@/global/services/consulActions";

export async function getTiposIdentificacionActivos(): Promise<TiposIdentificacionResponse> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const response = await fetch(
      `${consul?.envToObtain}/api/v1/tipos-identificacion-activos`,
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
    const consul = await getEnvHeader("API_BASE_URL");
    const response = await fetch(
      `${consul?.envToObtain}/api/v1/tipos-persona-activos`,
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
    const consul = await getEnvHeader("API_BASE_URL");
    const response = await fetch(
      `${consul?.envToObtain}/api/v1/nacionalidades-selectores?activo=true`,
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
    const [
      tiposIdentResponse,
      tiposPersonaResponse,
      nacionalidadesResponse,
      regionesResponse,
    ] = await Promise.all([
      getTiposIdentificacionActivos(),
      getTiposPersonaActivos(),
      getNacionalidadesActivas(),
      getRegiones(),
    ]);

    return {
      tiposIdentificacion: tiposIdentResponse.data,
      tiposPersona: tiposPersonaResponse.data,
      nacionalidades: nacionalidadesResponse.data,
      regiones: regionesResponse.data,
    };
  } catch (error) {
    console.error(
      "Error al obtener catálogos del formulario de denunciado:",
      error,
    );
    throw error;
  }
}
