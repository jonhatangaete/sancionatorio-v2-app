"use server";

import { getEnvHeader } from "@/global/services/consulActions";
import { RegionesFilters, RegionesResponse } from "./regiones";

export async function getRegionesServerAction(
  filters: RegionesFilters = {},
): Promise<RegionesResponse> {
  try {
    const params = new URLSearchParams();

    if (filters.regionName) params.append("regionName", filters.regionName);
    if (filters.page) params.append("page", filters.page.toString());
    if (filters.limit) params.append("limit", filters.limit.toString());
    if (filters.sort) params.append("sort", filters.sort);
    if (filters.includeProvincias)
      params.append("includeProvincias", filters.includeProvincias.toString());
    if (filters.includeProvinciasWithComunas)
      params.append(
        "includeProvinciasWithComunas",
        filters.includeProvinciasWithComunas.toString(),
      );
    const consul = await getEnvHeader("API_BASE_REGIONES_URL");
    const urlBase = consul?.envToObtain || process.env.API_BASE_REGIONES_URL;

    const url = `${urlBase}/api/regiones?${params.toString()}`;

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
      throw new Error(
        `Error del servidor: ${response.status} - ${response.statusText}`,
      );
    }

    const result: RegionesResponse = await response.json();

    return result;
  } catch (error) {
    throw error;
  }
}
