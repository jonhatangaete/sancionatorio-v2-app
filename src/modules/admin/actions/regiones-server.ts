
"use server";

import { RegionesFilters, RegionesResponse } from './regiones';

export async function getRegionesServerAction(
  filters: RegionesFilters = {},
): Promise<RegionesResponse> {
  try {
    console.log("🔄 Server Action: Cargando regiones con filtros:", filters);

    const params = new URLSearchParams();

    if (filters.regionName) params.append('regionName', filters.regionName);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    if (filters.sort) params.append('sort', filters.sort);
    if (filters.includeProvincias) params.append('includeProvincias', filters.includeProvincias.toString());
    if (filters.includeProvinciasWithComunas) params.append('includeProvinciasWithComunas', filters.includeProvinciasWithComunas.toString());

    // Construir la URL para la ruta API interna
    const baseUrl = process.env.NODE_ENV === 'development' 
      ? 'http://localhost:3000' 
      : process.env.VERCEL_URL 
      ? `https://${process.env.VERCEL_URL}` 
      : 'http://localhost:3000';

    const url = `${baseUrl}/api/regiones?${params.toString()}`;
    console.log("🔗 Server Action URL:", url);

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "RegionesServerAction/1.0",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Server Action Error:", response.status, errorText);
      throw new Error(`Error del servidor: ${response.status} - ${response.statusText}`);
    }

    const result: RegionesResponse = await response.json();
    console.log("✅ Server Action: Regiones cargadas exitosamente");

    return result;
  } catch (error) {
    console.error("❌ Error en Server Action:", error);
    throw error;
  }
}
