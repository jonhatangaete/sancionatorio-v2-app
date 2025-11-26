import { getUserContext } from "@/global/context/UserContext";
import { TiposDenunciaResponse } from "@/global/interfaces/tipos_denuncia_response";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://desa-sag-sancionatoriov2-api.apps.nofxqh48.eastus.aroapp.io";

export async function getTiposDenunciaActivos(): Promise<TiposDenunciaResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/tipos-denuncia-activos`,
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
