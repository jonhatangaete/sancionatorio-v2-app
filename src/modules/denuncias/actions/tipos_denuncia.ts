import { getUserContext } from "@/global/context/UserContext";
import { TiposDenunciaResponse } from "@/global/interfaces/tipos_denuncia_response";
import { getEnvHeader } from "@/global/services/consulActions";

export async function getTiposDenunciaActivos(): Promise<TiposDenunciaResponse> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const response = await fetch(
      `${consul.envToObtain}/api/v1/tipos-denuncia-activos`,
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
    console.error("Error al obtener tipos de denuncia activos:", error);
    throw error;
  }
}
