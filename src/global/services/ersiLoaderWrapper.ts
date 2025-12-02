import { loadModules } from "esri-loader";
import { getEnvHeader } from "./consulActions";

export async function loadEsriModules(modules: string[]): Promise<any[]> {
  const consul = await getEnvHeader("URL_ARCGIS");
  return loadModules(modules, {
    url: consul?.envToObtain ? consul?.envToObtain : "",
  });
}

export function getInstance<T>(
  type: new (paramObj?: any) => T,
  paramObj?: any,
): T {
  return new type(paramObj);
}
