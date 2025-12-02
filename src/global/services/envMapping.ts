export interface EnvMapping {
  key: string;
  consulKey: string;
  transform?: (value: any) => string;
}

export const envMappings: EnvMapping[] = [
  // Agrega más mappings según el proyecto
  { key: "API_BASE_URL", consulKey: "apiBaseUrl" },
  { key: "API_REGIONES", consulKey: "apiBaseRegionesUrl" },
  { key: "OFICINAS_API_URL", consulKey: "apiBaseOficinasUrl" },
  { key: "NEXT_PUBLIC_API_BASE_REGIONES_URL", consulKey: "apiBaseRegionesUrl" },
  { key: "NEXT_PUBLIC_OFICINAS_API_URL", consulKey: "apiBaseOficinasUrl" },
  { key: "URL_BASE_ARCGIS", consulKey: "urlBaseARCGIS" },
];

export function mapConsulToEnvVariables(
  consulConfig: Record<string, any>,
): Array<{ key: string; value: string }> {
  return envMappings.reduce(
    (acc, mapping) => {
      try {
        // Manejar propiedades anidadas como 'redisConfig.host'
        const consulKeyParts = mapping.consulKey.split(".");
        let consulValue: any = consulConfig;

        // Navegar a través de las propiedades anidadas
        for (const part of consulKeyParts) {
          if (consulValue === undefined || consulValue === null) {
            break;
          }
          consulValue = consulValue[part];
        }

        if (consulValue !== undefined && consulValue !== null) {
          const value = mapping.transform
            ? mapping.transform(consulValue)
            : consulValue;
          acc.push({ key: mapping.key, value: String(value) });
        }
      } catch (error) {
        console.error(
          `Error al mapear la variable ${mapping.key} desde ${mapping.consulKey}:`,
          error,
        );
      }
      return acc;
    },
    [] as Array<{ key: string; value: string }>,
  );
}
