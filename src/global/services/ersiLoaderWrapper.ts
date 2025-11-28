import { loadModules } from "esri-loader";

// Configuración de prueba para build
const URL_ARCGIS = process.env.NEXT_PUBLIC_URL_ARCGIS;

export async function loadEsriModules(modules: string[]): Promise<any[]> {
  return loadModules(modules, {
    url: URL_ARCGIS,
  });
}

export function getInstance<T>(
  type: new (paramObj?: any) => T,
  paramObj?: any,
): T {
  return new type(paramObj);
}
