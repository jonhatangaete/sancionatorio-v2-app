'use server';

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
    APP_NAME: 'sag.sancionatoriov2.appweb',
    APP_URL: 'https://sag-tramites.azurewebsites.net',
    API_URL: 'https://api.sag-tramites.azurewebsites.net', 
    API: ''
};
function isCacheValid(): boolean {
    if (!configCache) return false;
    const now = Date.now();
    return (now - configCache.timestamp) < CACHE_DURATION;
}

// Función para validar variables de entorno requeridas
function validateConsulEnvironmentVariables() {
    const requiredVars = ['CONSUL_HOST', 'CONSUL_PORT', 'CONSUL_SECURE', 'CONSUL_PROMISIFY', 'CONSUL_ACL_TOKEN'];
    const missingVars = requiredVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
        // Solo log en desarrollo
        if (process.env.NODE_ENV === 'dev') {
            console.warn(`⚠️ Variables de entorno faltantes: ${missingVars.join(', ')}`);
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
    
    const protocol = process.env.CONSUL_SECURE === 'true' ? 'https' : 'http';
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
                'X-Consul-Token': process.env.CONSUL_ACL_TOKEN || ''
            }
        });
        
        if (!response.ok) {
            if (process.env.NODE_ENV === 'dev') {
                console.warn(`⚠️ Error en petición a Consul: ${response.status} ${response.statusText}`);
            }
            return null;
        }
        
        return await response.json();
    } catch (error) {
        if (process.env.NODE_ENV === 'dev') {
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

    // Si NODE_ENV es development, es entorno local
    if (process.env.NODE_ENV === 'development') {
        return 'local';
    }

    // Si estamos en Replit (detectar por hostname replit.dev)
    if (typeof window !== 'undefined' && window.location.hostname.includes('replit.dev')) {
        return 'local';
    }

    // Si APP_URL está definido, validar por la URL
    if (process.env.APP_URL) {
        const url = process.env.APP_URL.toLowerCase();
        console.log(`🔍 Obteniendo entorno de la URL: ${url}`);
        
        // Si la URL contiene indicadores de desarrollo, testing o replit
        if (url.includes('desa') || url.includes('dev') || url.includes('local') || url.includes('replit')) {
            return 'local';
        } else if (url.includes('test') || url.includes('qa') || url.includes('staging')) {
            return 'test';
        }
        
        // Si no contiene indicadores de desarrollo o testing, asumimos que es producción
        return 'prod';
    }

    // Si no hay variables de Consul, es local
    if (!validateConsulEnvironmentVariables()) {
        return 'local';
    }

    // Por defecto es local (más seguro para desarrollo)
    return 'local';
}

export async function getEnvValue(key: string) {
    // Primero verificar si hay una sobreescritura local
    const localOverride = LOCAL_OVERRIDES.find(item => item.key === key);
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
        if (process.env.NODE_ENV === 'production' && !validateConsulEnvironmentVariables()) {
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
    if (process.env.NODE_ENV === 'production' && !validateConsulEnvironmentVariables()) {
        const envValues = Object.entries(BUILD_CONFIG).map(([key, value]) => ({
            key,
            value: LOCAL_OVERRIDES.find(item => item.key === key)?.value || value
        }));
        
        configCache = {
            timestamp: Date.now(),
            data: envValues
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
                value: LOCAL_OVERRIDES.find(override => override.key === item.key)?.value || item.value
            }));
            // Agregar las variables de Redis a la configuración
            const redisConfigItems = [
                { key: 'REDIS_HOST', value: '' },
            ];

            // Combinar las configuraciones existentes con las de Redis
            const combinedConfig = [...finalEnvValues];
            redisConfigItems.forEach(redisItem => {
                const existingIndex = combinedConfig.findIndex(item => item.key === redisItem.key);
                if (existingIndex >= 0) {
                    combinedConfig[existingIndex] = redisItem;
                } else {
                    combinedConfig.push(redisItem);
                }
            });
            
            configCache = {
                timestamp: Date.now(),
                data: combinedConfig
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
        console.error('❌ Error getting config:', error);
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
        
        // Si es entorno local, usar variables de .env.local
        if(env === 'local'){
            console.log('✅ Entorno local detectado - usando variables de .env.local');
            // Retornar las variables de entorno locales
            return {
                API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
                API_REGIONES: process.env.NEXT_PUBLIC_API_BASE_REGIONES_URL
            };
        }
        
        // Para otros entornos, intentar usar Consul
        const config = await getConsulConfig(env);

        // Verificar si tenemos la configuración
        if (!config) {
            console.warn('⚠️ No se pudo obtener configuración de Consul, usando variables locales');
            return {
                API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
                API_REGIONES: process.env.NEXT_PUBLIC_API_BASE_REGIONES_URL
            };
        }
        // Establecer las variables de entorno utilizando el mapeo definido
        console.log('📋 Setting environment variables using mapping');
        
        // Establecer las variables mapeadas
        config.forEach(({ key, value }: { key: string; value: string }) => {
            if (key === 'REDIS_CONFIG_VALUE') {
             
            } else {
                console.log(value);
                // console.log(`🔧 Setting environment variable: ${key} = ${value.includes('password') ? '********' : value}`);
                process.env[key] = value;
            }
        });
        console.log(process.env.API_URL)
        
        // Cargar la configuración de Redis directamente
        try {
            // Verificar si existe la clave redisConfigValue
            
    
            

        } catch (redisError) {
            console.error('❌ Error cargando configuración de Redis:', redisError);
            // Continuar a pesar del error
        }
        
        console.log('✅ Environment variables initialized successfully from Consul');
        return config;
        
    } catch (error) {
        console.error('❌ Error setting environment variables:', error);
        // En caso de error, intentar usar variables locales
        console.warn('⚠️ Fallback a variables de entorno locales');
        return {
            API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
            API_REGIONES: process.env.NEXT_PUBLIC_API_BASE_REGIONES_URL
        };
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
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(serviceDetails)
        });
        
        console.log(` 📣 Service registered with ID: ${serviceDetails.id}`);
    } catch (error) {
        console.error('❌ Error registering service:', error);
        throw error;
    }
}

export async function deregisterService(serviceId: string) {
    try {
        await consulRequest(`/agent/service/deregister/${serviceId}`, {
            method: 'PUT'
        });
        
        console.log(` 🚫 Service deregistered with ID: ${serviceId}`);
    } catch (error) {
        console.error('❌ Error deregistering service:', error);
        throw error;
    }
}