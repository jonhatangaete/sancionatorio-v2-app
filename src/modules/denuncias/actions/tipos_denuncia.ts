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

export function getNombreFiscalizador(id: string): string {
  const ID_FUNCIONARIO_SAG = "2";
  const nombresFiscalizador: any = {
    "1": "Inspector Externo-Carabinero",
    "2": "",
    "3": "Inspector Externo-CONAF",
  };
  const isFiscalizadorExterno = nombresFiscalizador[id];

  // Si no es de este tipo, mandar peticion a buscar al usuario logeado.
  return isFiscalizadorExterno
    ? id === ID_FUNCIONARIO_SAG
      ? "Funcionario SAG"
      : nombresFiscalizador[id]
    : "";
}
