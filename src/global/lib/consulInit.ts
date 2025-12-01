// lib/consulInit.ts
import { setEnvironmentVariables } from '../services/consulActions'; // Updated import path

// Clave para almacenar el estado de inicialización en localStorage (cliente) o en memoria (servidor)
const INIT_STATE_KEY = 'consul_initialized_state';

// Variable para seguimiento de inicialización en memoria (para el servidor)
let consulInitPromise: Promise<any> | null = null;

/**
 * Verifica si las variables de entorno ya están inicializadas
 * @returns boolean indicando si ya están inicializadas
 */
async function checkIfInitialized(): Promise<boolean> {
  // En el cliente, verificar localStorage
  if (typeof window !== 'undefined') {
    return localStorage.getItem(INIT_STATE_KEY) === 'true';
  }
  
  // En el servidor, verificar si las variables críticas están definidas
  // Esto es más confiable que una bandera global que no persiste entre contextos
  return !!process.env.API_TRAMITES_BASE_URL && 
         !!process.env.API_PERSONAS_BASE_URL && 
         !!process.env.REDIS_HOST;
}

/**
 * Marca las variables de entorno como inicializadas
 */
async function markAsInitialized() {
  // En el cliente, usar localStorage
  if (typeof window !== 'undefined') {
    localStorage.setItem(INIT_STATE_KEY, 'true');
    return;
  }
  
  // En el servidor no necesitamos hacer nada adicional, ya que
  // verificamos directamente la existencia de las variables
}

/**
 * Inicializa las variables de entorno desde Consul una sola vez
 * @returns Promise que se resuelve cuando la inicialización se completa
 */
export async function initializeConsulOnce() {
  // Verificar si ya está inicializado
  const isInitialized = await checkIfInitialized();
  if (isInitialized) {
    console.log('📝 Variables de entorno ya inicializadas, omitiendo...');
    return;
  }
  
  // Si hay una inicialización en progreso, esperar a que termine
  if (consulInitPromise) {
    console.log('⏳ Inicialización en progreso, esperando...');
    return consulInitPromise;
  }
  
  // Iniciar el proceso de inicialización
  console.log('🚀 Inicializando variables de entorno desde Consul...');
  
  // eslint-disable-next-line no-async-promise-executor
  consulInitPromise = new Promise(async (resolve, reject) => {
    try {
      const config = await setEnvironmentVariables();
      
      // Marcar como inicializado
      await markAsInitialized();
      
      console.log('✅ Variables de entorno inicializadas correctamente:', 
                 Object.keys(process.env).filter(key => 
                   key.startsWith('REDIS_') || key.startsWith('APP_') || key.startsWith('CONSUL_') || key.startsWith('API_')
                 ).length + ' variables cargadas');
      resolve(config);
    } catch (error) {
      console.error('❌ Error al inicializar variables de entorno:', error);
      consulInitPromise = null; // Resetear para permitir futuros intentos
      reject(error);
    }
  });
  
  return consulInitPromise;
}

// Para comprobar si ya se inicializó
export async function isConsulInitialized() {
  return await checkIfInitialized();
}