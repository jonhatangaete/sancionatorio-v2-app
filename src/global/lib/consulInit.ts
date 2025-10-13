// lib/consulInit.ts
import { setEnvironmentVariables } from '../services/consulActions';

const INIT_STATE_KEY = 'consul_initialized_state';
let consulInitPromise: Promise<any> | null = null;
let isInitialized = false;

async function checkIfInitialized(): Promise<boolean> {
  // Si ya sabemos que está inicializado, retornar true
  if (isInitialized) return true;
  
  // En el cliente, verificar localStorage
  if (typeof window !== 'undefined') {
    return localStorage.getItem(INIT_STATE_KEY) === 'true';
  }
  
  // En el servidor, verificar variables críticas
  return !!process.env.API_TRAMITES_BASE_URL && 
         !!process.env.API_PERSONAS_BASE_URL
}

async function markAsInitialized() {
  isInitialized = true;
  
  if (typeof window !== 'undefined') {
    localStorage.setItem(INIT_STATE_KEY, 'true');
  }
}

export async function initializeConsulOnce() {
  // Verificar si ya está inicializado
  if (await checkIfInitialized()) {
    console.log('📝 Variables de entorno ya inicializadas, omitiendo...');
    return;
  }
  
  // Si hay una inicialización en progreso, retornar esa promesa
  if (consulInitPromise) {
    console.log('⏳ Inicialización en progreso, esperando...');
    return consulInitPromise;
  }
  
  console.log('🚀 Inicializando variables de entorno desde Consul...');
  
  consulInitPromise = (async () => {
    try {
      const config = await setEnvironmentVariables();
      await markAsInitialized();
      
      console.log('✅ Variables de entorno inicializadas correctamente');
      return config;
    } catch (error) {
      console.error('❌ Error al inicializar variables de entorno:', error);
      consulInitPromise = null;
      throw error;
    }
  })();
  
  return consulInitPromise;
}

export async function isConsulInitialized() {
  return await checkIfInitialized();
}

// Exportar una promesa que se resuelve cuando Consul está listo
export const consulReady = initializeConsulOnce();