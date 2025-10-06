
import { NextRequest, NextResponse } from 'next/server';

const REGIONES_API_BASE = "https://desa-transversal-apiregionalizacion-v2.apps.nofxqh48.eastus.aroapp.io";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Construir la URL de la API externa con los parámetros
    const apiUrl = new URL(`${REGIONES_API_BASE}/api/v2/regiones`);
    
    // Copiar todos los parámetros de búsqueda
    searchParams.forEach((value, key) => {
      apiUrl.searchParams.append(key, value);
    });

    console.log("🔗 Haciendo petición a:", apiUrl.toString());

    const response = await fetch(apiUrl.toString(), {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': 'RegionesProxy/1.0',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error("❌ Error en respuesta:", response.status, response.statusText);
      return NextResponse.json(
        { error: `Error del servidor: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log("✅ Datos obtenidos exitosamente");

    return NextResponse.json(data, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });

  } catch (error) {
    console.error("❌ Error en proxy de regiones:", error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
