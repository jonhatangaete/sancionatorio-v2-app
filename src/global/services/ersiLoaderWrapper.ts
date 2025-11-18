import { loadModules } from "esri-loader";

// Configuración de prueba para build
const URLS = {
  url_arcgis: "https://js.arcgis.com/4.18/init.js",
};

export async function loadEsriModules(modules: string[]): Promise<any[]> {
  return loadModules(modules, {
    url: URLS.url_arcgis,
  });
}

export function getInstance<T>(
  type: new (paramObj?: any) => T,
  paramObj?: any,
): T {
  return new type(paramObj);
}
