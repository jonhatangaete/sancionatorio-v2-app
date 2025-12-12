"use server";

import { validateEnvironmentVariables as validateEnvVars } from "@/global/services/envValidator";
import { mapConsulToEnvVariables } from "@/global/services/envMapping";

// Declaración de tipo global para RequestInit
declare global {
    interface RequestInit {
        // eslint-disable-next-line no-undef
        headers?: HeadersInit;
        params?: URLSearchParams;
    }
}

// Cache para almacenar la configuración
let configCache: { data: any; timestamp: number } | null = null;
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

// Flag para controlar si Redis ya fue cargado
let redisConfigLoaded = false;

// Configuración local que tiene prioridad sobre Consul
const LOCAL_OVERRIDES: { key: string; value: string }[] = [
    // Ejemplo: { key: 'API_URL', value: 'http://localhost:3000' },
    // Ejemplo: { key: 'REDIS_HOST', value: 'localhost' },
];

// Configuración de prueba para build
const BUILD_CONFIG = {
    APP_NAME: "sag-tramites",
    APP_URL: "https://sag-tramites.azurewebsites.net",
    API_URL: "https://api.sag-tramites.azurewebsites.net",
    REDIS_HOST: "localhost",
    REDIS_PORT: "6379",
    REDIS_PASSWORD: "",
    REDIS_TLS: "false",
    REDIS_EXPIRE_SECONDS: "3600",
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
        if (process.env.NODE_ENV === "development") {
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
            if (process.env.NODE_ENV === "development") {
                console.warn(
                    `⚠️ Error en petición a Consul: ${response.status} ${response.statusText}`,
                );
            }
            return null;
        }

        return await response.json();
    } catch (error) {
        if (process.env.NODE_ENV === "development") {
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
    // Si CONSUL_ENV está definido, usarlo (para desarrollo local)
    if (process.env.CONSUL_ENV) {
        return process.env.CONSUL_ENV;
    }

    // Si APP_URL está definido, validar por la URL
    if (process.env.APP_URL) {
        const url = process.env.APP_URL.toLowerCase();
        console.log(`🔍 Obteniendo entorno de la URL: ${url}`);

        // Si la URL contiene indicadores de desarrollo o testing
        if (
            url.includes("desa") ||
            url.includes("dev") ||
            url.includes("local")
        ) {
            return "dev";
        } else if (
            url.includes("test") ||
            url.includes("qa") ||
            url.includes("staging")
        ) {
            return "test";
        }

        // Si no contiene indicadores de desarrollo o testing, asumimos que es producción
        return "prod";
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

            // Cargar Redis solo si no se ha cargado antes
            if (!redisConfigLoaded) {
                await loadRedisConfigIfNeeded();
                redisConfigLoaded = true;
            }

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
            const redisConfigItems = [
                { key: "REDIS_HOST", value: process.env.REDIS_HOST },
                { key: "REDIS_PORT", value: process.env.REDIS_PORT },
                {
                    key: "REDIS_PASSWORD",
                    value: process.env.REDIS_PASSWORD || "",
                },
                {
                    key: "REDIS_EXPIRE_SECONDS",
                    value: process.env.REDIS_EXPIRE_SECONDS || "3600",
                },
            ];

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

async function getRedisConfig() {
    const redisConfigKey = "db/redis";
    const env = process.env.CONSUL_ENV || "dev";
    const fullKey = `${env}/${redisConfigKey}`;

    console.log(
        `🔍 Buscando configuración de Redis en Consul con clave: ${fullKey}`,
    );

    const valueStr = await getKVValue(fullKey);

    if (!valueStr) {
        console.error(`❌ No Redis config found for key: ${fullKey}`);
        throw new Error(`No Redis config found for key: ${fullKey}`);
    }

    try {
        return JSON.parse(valueStr);
    } catch (error) {
        console.error("❌ Error parsing Redis config JSON:", error);
        throw error;
    }
}

export async function loadRedisConfigIfNeeded() {
    // Si Redis ya fue cargado, no hacer nada
    if (redisConfigLoaded) {
        return;
    }

    try {
        const redisConfigKey = "db/redis";
        const env = await determineEnvironmentFromUrl();
        const fullKey = `${env}/${redisConfigKey}`;

        const valueStr = await getKVValue(fullKey);
        if (!valueStr) {
            throw new Error(`No Redis config found for key: ${fullKey}`);
        }

        const redisConfig = JSON.parse(valueStr);

        // Establecer las variables de entorno para Redis
        process.env.REDIS_HOST = redisConfig.host;
        process.env.REDIS_PORT = redisConfig.port.toString();
        if (redisConfig.password) {
            process.env.REDIS_PASSWORD = redisConfig.password;
        }

        // Establecer tiempo de expiración si está presente
        if (redisConfig.expireSeconds) {
            process.env.REDIS_EXPIRE_SECONDS =
                redisConfig.expireSeconds.toString();
        }

        // Verificar si es Azure Redis Cache
        if (
            redisConfig.host &&
            redisConfig.host.includes(".redis.cache.windows.net")
        ) {
            // Si estamos usando CONSUL_ENV, usar puerto 6379 sin TLS
            if (process.env.CONSUL_ENV) {
                console.log(
                    "🔍 Detectado entorno de producción (consul), usando puerto para desarrollo local",
                );
                process.env.REDIS_PORT = "6379";
                process.env.REDIS_TLS = "false";
            } else if (
                process.env.APP_URL &&
                process.env.APP_URL.toLowerCase().includes("desa")
            ) {
                // Si la URL contiene 'desa', usar puerto 6369
                console.log(
                    "🔍 Detectado entorno de desarrollo (desa), usando puerto sin TLS",
                );
                process.env.REDIS_PORT = "6379";
                process.env.REDIS_TLS = "false";
            } else {
                // Si no hay CONSUL_ENV, usar puerto 6380 con TLS para Azure Redis Cache
                console.log(
                    "🔍 Detectado entorno de producción, usando puerto 6380 con TLS",
                );
                process.env.REDIS_PORT = "6380";
                process.env.REDIS_TLS = "true";
            }
        }

        redisConfigLoaded = true;
    } catch (error) {
        if (process.env.NODE_ENV === "development") {
            console.warn("⚠️ Error cargando configuración de Redis:", error);
        }
    }
}

export async function setEnvironmentVariables() {
    try {
        const env = await determineEnvironmentFromUrl();
        const config = await getConsulConfig(env);

        // Verificar si tenemos la configuración
        if (!config) {
            console.error(
                "❌ No configuration available to set environment variables",
            );
            throw new Error(
                "No configuration available to set environment variables",
            );
        }

        // Establecer las variables de entorno utilizando el mapeo definido
        console.log("📋 Setting environment variables using mapping");

        // Establecer las variables mapeadas
        config.forEach(({ key, value }: { key: string; value: string }) => {
            if (key === "REDIS_CONFIG_VALUE") {
                console.log(
                    `🔍 Redis key found: ${value}, skipping for dedicated function`,
                );
            } else {
                console.log(
                    `🔧 Setting environment variable: ${key} = ${value.includes("password") ? "********" : value}`,
                );
                process.env[key] = value;
            }
        });

        // Cargar la configuración de Redis directamente
        try {
            // Verificar si existe la clave redisConfigValue
            if (config.find((item: any) => item.key === "REDIS_CONFIG_VALUE")) {
                console.log(
                    `🔍 Encontrada clave redisConfigValue: ${config.find((item: any) => item.key === "REDIS_CONFIG_VALUE")?.value}`,
                );
                // Cargar la configuración de Redis desde la clave especificada
                await loadRedisConfigFromKey(
                    env,
                    config.find(
                        (item: any) => item.key === "REDIS_CONFIG_VALUE",
                    )?.value || "",
                );
            } else {
                console.warn(
                    "⚠️ Redis config key (redisConfigValue) not found in configuration",
                );

                // Intentar cargar la configuración de Redis directamente desde db/redis
                console.log(
                    "🔍 Intentando cargar configuración de Redis desde db/redis",
                );
                await loadRedisConfigFromKey(env, "db/redis");
            }

            // Marcar la configuración de Redis como cargada
            redisConfigLoaded = true;

            // Verificar que las variables de Redis estén correctamente configuradas
            if (process.env.REDIS_HOST && process.env.REDIS_PORT) {
                console.log("✅ Variables de Redis encontradas:");
                console.log(`   - REDIS_HOST: ${process.env.REDIS_HOST}`);
                console.log(`   - REDIS_PORT: ${process.env.REDIS_PORT}`);
                console.log(
                    `   - REDIS_PASSWORD: ${process.env.REDIS_PASSWORD ? "********" : "No configurado"}`,
                );
            } else {
                console.warn(
                    "⚠️ Variables críticas de Redis no encontradas después de la inicialización",
                );
            }
        } catch (redisError) {
            console.error(
                "❌ Error cargando configuración de Redis:",
                redisError,
            );
            // Continuar a pesar del error
        }

        console.log("✅ Environment variables initialized successfully");
        return config;
    } catch (error) {
        console.error("❌ Error setting environment variables:", error);
        throw error;
    }
}

// Función para cargar la configuración de Redis desde una clave específica
async function loadRedisConfigFromKey(env: string, redisConfigKey: string) {
    const fullKey = `${env}/${redisConfigKey}`;

    console.log(
        `🔍 Buscando configuración de Redis en Consul con clave: ${fullKey}`,
    );

    try {
        const valueStr = await getKVValue(fullKey);

        if (!valueStr) {
            console.error(`❌ No Redis config found for key: ${fullKey}`);
            throw new Error(`No Redis config found for key: ${fullKey}`);
        }

        const redisConfig = JSON.parse(valueStr);

        // Verificar que tengamos los campos requeridos
        if (!redisConfig.host || redisConfig.port === undefined) {
            console.error("❌ Redis config missing required fields");
            throw new Error("Redis config missing required fields");
        }

        // Establecer las variables de entorno para Redis
        process.env.REDIS_HOST = redisConfig.host;
        process.env.REDIS_PORT = redisConfig.port.toString();
        if (redisConfig.password) {
            process.env.REDIS_PASSWORD = redisConfig.password;
        }

        // Establecer tiempo de expiración si está presente
        if (redisConfig.expireSeconds) {
            process.env.REDIS_EXPIRE_SECONDS =
                redisConfig.expireSeconds.toString();
        }

        // Verificar si es Azure Redis Cache
        if (
            redisConfig.host &&
            redisConfig.host.includes(".redis.cache.windows.net")
        ) {
            console.log("🔍 Detectado Azure Redis Cache");

            // Si estamos usando CONSUL_ENV, asegurarnos de usar el puerto 6379 sin TLS
            if (process.env.CONSUL_ENV) {
                console.log(
                    `🔍 CONSUL_ENV detectado: ${process.env.CONSUL_ENV}, usando puerto 6379 sin TLS`,
                );
                process.env.REDIS_PORT = "6379";
                process.env.REDIS_TLS = "false";
            } else if (
                process.env.APP_URL &&
                process.env.APP_URL.toLowerCase().includes("desa")
            ) {
                // Si la URL contiene 'desa', usar puerto 6369
                process.env.REDIS_PORT = "6369";
                process.env.REDIS_TLS = "false";
            } else {
                // Si no hay CONSUL_ENV, usar puerto 6380 con TLS para Azure Redis Cache
                console.log(
                    "🔍 No se detectó CONSUL_ENV, usando puerto 6380 con TLS para Azure Redis Cache",
                );
                process.env.REDIS_PORT = "6380";
                process.env.REDIS_TLS = "true";
            }
        }

        // Actualizar la caché de configuración con las variables de Redis
        if (configCache && configCache.data) {
            const redisConfigItems = [
                { key: "REDIS_HOST", value: process.env.REDIS_HOST },
                { key: "REDIS_PORT", value: process.env.REDIS_PORT },
                {
                    key: "REDIS_PASSWORD",
                    value: process.env.REDIS_PASSWORD || "",
                },
                {
                    key: "REDIS_EXPIRE_SECONDS",
                    value: process.env.REDIS_EXPIRE_SECONDS || "3600",
                },
            ];

            // Actualizar o agregar las variables de Redis en la caché
            redisConfigItems.forEach((item) => {
                const existingIndex = configCache!.data.findIndex(
                    (cacheItem: any) => cacheItem.key === item.key,
                );
                if (existingIndex >= 0) {
                    configCache!.data[existingIndex] = item;
                } else {
                    configCache!.data.push(item);
                }
            });
        }

        console.log("📊 Redis configuration summary:");
        console.log(`   - Host: ${process.env.REDIS_HOST}`);
        console.log(`   - Port: ${process.env.REDIS_PORT}`);
        console.log(
            `   - Password: ${process.env.REDIS_PASSWORD ? "********" : "No configurado"}`,
        );
        console.log(
            `   - Expire Seconds: ${process.env.REDIS_EXPIRE_SECONDS || "No configurado"}`,
        );
        console.log(
            `   - Azure Redis Cache: ${process.env.REDIS_HOST?.includes(".redis.cache.windows.net") ? "Yes" : "No"}`,
        );

        if (process.env.REDIS_HOST?.includes(".redis.cache.windows.net")) {
            console.log(
                `   - CONSUL_ENV: ${process.env.CONSUL_ENV || "No configurado"} (using port ${process.env.REDIS_PORT} ${process.env.REDIS_TLS === "true" ? "with" : "without"} TLS)`,
            );

            // Verificar que la configuración del puerto sea correcta
            if (
                process.env.CONSUL_ENV &&
                process.env.REDIS_PORT === "6379" &&
                process.env.REDIS_TLS !== "true"
            ) {
                console.log(
                    "   - ✅ Port configuration is correct for CONSUL_ENV (6379 without TLS)",
                );
            } else if (
                process.env.APP_URL &&
                process.env.APP_URL.toLowerCase().includes("desa") &&
                process.env.REDIS_PORT === "6369" &&
                process.env.REDIS_TLS !== "true"
            ) {
                console.log(
                    "   - ✅ Port configuration is correct for DESA environment (6369 without TLS)",
                );
            } else if (
                !process.env.CONSUL_ENV &&
                process.env.REDIS_PORT === "6380" &&
                process.env.REDIS_TLS === "true"
            ) {
                console.log(
                    "   - ✅ Port configuration is correct for Azure Redis Cache without CONSUL_ENV (6380 with TLS)",
                );
            } else {
                console.warn(
                    "   - ⚠️ Port configuration might not be optimal for this environment",
                );
            }
        }

        // Marcar como cargado
        redisConfigLoaded = true;

        return redisConfig;
    } catch (error) {
        console.error(
            `❌ Error loading Redis config from key ${fullKey}:`,
            error,
        );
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

// Tipos para la función
export type EnvHeader = {
    envToObtain: string | null;
};

export type EnvHeaderError = {
    error: string;
    message: string;
};

// Función principal
export async function getEnvHeader(env: string | null): Promise<EnvHeader> {
    try {
        const envToObtain = await getEnvValue(env ? env : "API_BASE_URL");

        return {
            envToObtain,
        };
    } catch (error) {
        console.error("Error getting env header:", error);
        return {
            envToObtain: null,
        };
    }
}
