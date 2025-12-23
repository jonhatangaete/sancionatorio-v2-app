import { getEnvHeader } from "@/global/services/consulActions";
import { NextRequest, NextResponse } from "next/server";

import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const SAGConsulConnector = require('@sag/consulconn')
const { SagRegistroLog: sagLog } = require('@sag/registrologs')

const consul = await getEnvHeader("API_BASE_REGIONES_URL");
const API_BASE_REGIONES_URL = consul?.envToObtain;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Construir la URL de la API externa con los parámetros
    const apiUrl = new URL(`${API_BASE_REGIONES_URL}/api/v2/regiones`);

    // Copiar todos los parámetros de búsqueda
    searchParams.forEach((value, key) => {
      apiUrl.searchParams.append(key, value);
    });

    const response = await fetch(apiUrl.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "User-Agent": "RegionesProxy/1.0",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      sagLog.logError(
        "❌ Error en respuesta:",
        response.status,
        response.statusText,
      );
      return NextResponse.json(
        { error: `Error del servidor: ${response.status}` },
        { status: response.status },
      );
    }

    const data = await response.json();

    return NextResponse.json(data, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  } catch (error) {
    sagLog.logError("❌ Error en proxy de regiones:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 },
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}
