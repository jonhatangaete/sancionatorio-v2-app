"use server";

import { validateEnvironmentVariables as validateEnvVars } from "@/global/services/envValidator";
import { mapConsulToEnvVariables } from "@/global/services/envMapping";

// Declaración de tipo global para RequestInit
declare global {
    interface RequestInit {
        // eslint-disable-next-line no-undef
        headers?: HeadersInit;
    }
}

// Cache para almacenar la configuración
let configCache: { data: any; timestamp: number } | null = null;
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

// Configuración local que tiene prioridad sobre Consul
const LOCAL_OVERRIDES: { key: string; value: string }[] = [
    // Ejemplo: { key: 'API_URL', value: 'http://localhost:3000' },
];

// Configuración de prueba para build
const BUILD_CONFIG = {
    APP_NAME: "sag.sancionatoriov2.appweb",
    APP_URL: "https://sag-tramites.azurewebsites.net",
    API_URL: "https://api.sag-tramites.azurewebsites.net",
    API: "",
};
function isCacheValid(): boolean {
    if (!configCache) return false;
    const now = Date.now();
    return now - configCache.timestamp < CACHE_DURATION;
}

// Función para validar variables de entorno requeridas
function validateConsulEnvironmentVariables() {
    const requiredVars = [
        "CONSUL_HOST",
        "CONSUL_PORT",
        "CONSUL_SECURE",
        "CONSUL_PROMISIFY",
        "CONSUL_ACL_TOKEN",
    ];
    const missingVars = requiredVars.filter((varName) => !process.env[varName]);

    if (missingVars.length > 0) {
        // Solo log en desarrollo
        if (process.env.NODE_ENV === "dev") {
            console.warn(
                `⚠️ Variables de entorno faltantes: ${missingVars.join(", ")}`,
            );
        }
        return false;
    }
    return true;
}

// Función para construir la URL base de Consul
function getConsulBaseUrl() {
    if (!validateConsulEnvironmentVariables()) {
        return null;
    }

    const protocol = process.env.CONSUL_SECURE === "true" ? "https" : "http";
    const host = process.env.CONSUL_HOST;
    const port = process.env.CONSUL_PORT;

    return `${protocol}://${host}:${port}/v1`;
}

// Función para realizar peticiones a la API de Consul
async function consulRequest(endpoint: string, options: any = {}) {
    const baseUrl = getConsulBaseUrl();
    if (!baseUrl) return null;

    const url = `${baseUrl}${endpoint}`;

    try {
        const response = await fetch(url, {
            ...options,
            headers: {
                ...options.headers,
                "X-Consul-Token": process.env.CONSUL_ACL_TOKEN || "",
            },
        });

        if (!response.ok) {
            if (process.env.NODE_ENV === "dev") {
                console.warn(
                    `⚠️ Error en petición a Consul: ${response.status} ${response.statusText}`,
                );
            }
            return null;
        }

        return await response.json();
    } catch (error) {
        if (process.env.NODE_ENV === "dev") {
            console.warn(`⚠️ Error en petición a Consul:`, error);
        }
        return null;
    }
}

// Función para obtener un valor de KV
async function getKVValue(key: string) {
    try {
        const result = await consulRequest(`/kv/${key}`);
        if (!result || !result[0] || !result[0].Value) {
            return null;
        }
        return atob(result[0].Value);
    } catch (error) {
        return null;
    }
}

// Función para determinar el entorno basado en la URL
export async function determineEnvironmentFromUrl(): Promise<string> {
    // Si CONSUL_ENV está definido explícitamente, usarlo (para desarrollo local en Replit)
    if (process.env.CONSUL_ENV === 'local') {
        return 'local';
    }

    // Intentar obtener la URL del servidor actual
    let url = process.env.APP_URL;
    
    // Si no hay APP_URL pero estamos en el servidor, intentar obtener el hostname
    if (!url && typeof process !== 'undefined') {
        // En producción, usar variables de entorno del sistema
        url = process.env.HOSTNAME || process.env.HOST || '';
    }

    if (url) {
        const urlLower = url.toLowerCase();
        console.log(`🔍 Obteniendo entorno de la URL: ${urlLower}`);

        // Si la URL contiene indicadores de desarrollo
        if (
            urlLower.includes("desa") ||
            urlLower.includes("dev") ||
            urlLower.includes("localhost") ||
            urlLower.includes("replit")
        ) {
            return "dev";
        } else if (
            urlLower.includes("test") ||
            urlLower.includes("qa") ||
            urlLower.includes("staging")
        ) {
            return "test";
        } else if (
            urlLower.includes("prod") ||
            urlLower.includes("apps.") // Azure ARO apps
        ) {
            return "prod";
        }
    }

    // Si NODE_ENV es development Y no hay variables de Consul, es local
    if (process.env.NODE_ENV === 'development' && !validateConsulEnvironmentVariables()) {
        return 'local';
    }

    // Por defecto es dev
    return "dev";
}

export async function getEnvValue(key: string) {
    // Primero verificar si hay una sobreescritura local
    const localOverride = LOCAL_OVERRIDES.find((item) => item.key === key);
    if (localOverride) {
        return localOverride.value;
    }

    // Verificar si la caché es válida
    if (isCacheValid() && configCache?.data) {
        const result = configCache.data.find((item: any) => item.key === key);
        if (result) {
            return result.value;
        }
    }

    // Si no hay caché válida o no se encuentra la clave
    const currentEnv = await determineEnvironmentFromUrl();
    const config = await getConsulConfig(currentEnv);

    if (!config) {
        // Si no hay configuración y estamos en build, usar configuración de prueba
        if (
            process.env.NODE_ENV === "production" &&
            !validateConsulEnvironmentVariables()
        ) {
            return BUILD_CONFIG[key as keyof typeof BUILD_CONFIG];
        }
        return null;
    }

    // Buscar la clave en la nueva configuración
    const result = config.find((item: any) => item.key === key);
    return result?.value || null;
}

export async function getConsulConfig(env: string) {
    // Si estamos en build y no hay variables de entorno, usar configuración de prueba
    if (
        process.env.NODE_ENV === "production" &&
        !validateConsulEnvironmentVariables()
    ) {
        const envValues = Object.entries(BUILD_CONFIG).map(([key, value]) => ({
            key,
            value:
                LOCAL_OVERRIDES.find((item) => item.key === key)?.value ||
                value,
        }));

        configCache = {
            timestamp: Date.now(),
            data: envValues,
        };

        return envValues;
    }

    try {
        const configKey = `${env}/${process.env.APP_NAME}/config`;
        const valueStr = await getKVValue(configKey);

        if (!valueStr) {
            return null;
        }

        try {
            const config = JSON.parse(valueStr);

            const envValues = await mapConsulToEnvVariables(config);

            // Aplicar sobreescrituras locales
            const finalEnvValues = envValues.map((item: any) => ({
                ...item,
                value:
                    LOCAL_OVERRIDES.find(
                        (override) => override.key === item.key,
                    )?.value || item.value,
            }));
            // Agregar las variables de Redis a la configuración
            const redisConfigItems = [{ key: "REDIS_HOST", value: "" }];

            // Combinar las configuraciones existentes con las de Redis
            const combinedConfig = [...finalEnvValues];
            redisConfigItems.forEach((redisItem) => {
                const existingIndex = combinedConfig.findIndex(
                    (item) => item.key === redisItem.key,
                );
                if (existingIndex >= 0) {
                    combinedConfig[existingIndex] = redisItem;
                } else {
                    combinedConfig.push(redisItem);
                }
            });

            configCache = {
                timestamp: Date.now(),
                data: combinedConfig,
            };

            return combinedConfig;
        } catch (error) {
            return null;
        }
    } catch (error) {
        return null;
    }
}

export async function getConfig() {
    try {
        const env = await determineEnvironmentFromUrl();
        const config = await getConsulConfig(env);
        return config;
    } catch (error) {
        console.error("❌ Error getting config:", error);
        throw error;
    }
}

export async function getConfigValue(key: string) {
    try {
        console.log(`🔄 Obtaining config value from Consul for key: ${key}`);

        const valueStr = await getKVValue(key);

        if (!valueStr) {
            console.warn(`⚠️ No value found for key: ${key}`);
            return null;
        }

        try {
            return JSON.parse(valueStr);
        } catch (error) {
            console.error(`❌ Error parsing JSON for key ${key}:`, error);
            return null;
        }
    } catch (error) {
        console.error(`❌ Error getting value for key ${key}:`, error);
        return null;
    }
}

export async function setEnvironmentVariables() {
    try {
        const env = await determineEnvironmentFromUrl();
        console.log(`🌍 Entorno detectado: ${env}`);
        
        if (env === "local") {
            console.log("✅ Entorno local detectado - usando variables de .env.local");
            return {
                API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
                API_REGIONES: process.env.NEXT_PUBLIC_API_BASE_REGIONES_URL
            };
        }
        
        const config = await getConsulConfig(env);

        // Verificar si tenemos la configuración
        if (!config) {
            console.warn("⚠️ No se pudo obtener configuración de Consul");
            throw new Error(
                "No configuration available to set environment variables",
            );
        }
        // Establecer las variables de entorno utilizando el mapeo definido
        console.log("📋 Setting environment variables using mapping");

            // Establecer las variables mapeadas
            config.forEach(({ key, value }: { key: string; value: string }) => {
                if (key === "REDIS_CONFIG_VALUE") {
                } else {
                    console.log(value);
                    // console.log(`🔧 Setting environment variable: ${key} = ${value.includes('password') ? '********' : value}`);
                    process.env[key] = value;
                }
            });
            console.log(process.env.API_URL);

            // Cargar la configuración de Redis directamente
            try {
                // Verificar si existe la clave redisConfigValue
            } catch (redisError) {
                console.error(
                    "❌ Error cargando configuración de Redis:",
                    redisError,
                );
                // Continuar a pesar del error
            }
            return config;
        }
        console.log("✅ Environment variables initialized successfully");
        return true;
    } catch (error) {
        console.error("❌ Error setting environment variables:", error);
        throw error;
    }
}

export async function registerService(serviceDetails: {
    id: string;
    name: string;
    address: string;
    port: number;
    check?: {
        http?: string;
        interval?: string;
        ttl?: string;
        deregister_critical_service_after?: string;
    };
}) {
    try {
        await consulRequest(`/agent/service/register`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(serviceDetails),
        });

        console.log(` 📣 Service registered with ID: ${serviceDetails.id}`);
    } catch (error) {
        console.error("❌ Error registering service:", error);
        throw error;
    }
}

export async function deregisterService(serviceId: string) {
    try {
        await consulRequest(`/agent/service/deregister/${serviceId}`, {
            method: "PUT",
        });

        console.log(` 🚫 Service deregistered with ID: ${serviceId}`);
    } catch (error) {
        console.error("❌ Error deregistering service:", error);
        throw error;
    }
}
