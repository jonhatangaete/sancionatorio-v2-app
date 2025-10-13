import { initializeConsulOnce } from "@/global/lib/consulInit";
import { NextRequest, NextResponse } from "next/server";

// Definición de rutas protegidas por rol
const RUTAS_PROTEGIDAS: { [key: string]: string[] } = {
  '/mantenedores/permisos': ['APT'],
  '/mantenedores/roles': ['APT'],
};

// Esta constante controla si queremos que el middleware o la página raíz maneje la redirección
// al área autenticada después del login
const REDIRECT_FROM_MIDDLEWARE = false;

// Variable para mantener un registro de operaciones en curso (persistente durante la vida de la aplicación)
const OPERACIONES_EN_CURSO = new Map<string, boolean>();
// Cache para userInfo, así evitamos múltiples llamadas para el mismo token
const USER_INFO_CACHE = new Map<string, any>();
// Cache para funcionarios, evitando múltiples llamadas
const FUNCIONARIO_CACHE = new Map<string, any>();
// Tiempo de vida del cache en milisegundos (5 minutos)
const CACHE_TTL = 5 * 60 * 1000;

// Última vez que se limpió el cache
let lastCacheCleanup = Date.now();

// 🔥 ESTE ES EL CONFIG QUE TE FALTA - ELIGE UNA OPCIÓN:

// OPCIÓN 1: Para todas las rutas (recomendado para inicialización)
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};

// OPCIÓN 2: Solo para rutas específicas (si prefieres)
// export const config = {
//   matcher: ['/api/:path*', '/mantenedores/:path*', '/dashboard/:path*'],
// };

export async function middleware(request: NextRequest) {
  console.log('🔧 Middleware ejecutándose para:', request.nextUrl.pathname);

  // Inicializar Consul al inicio del middleware si no se ha hecho
  try {
    await initializeConsulOnce();
    console.log('✅ Consul inicializado exitosamente');
  } catch (error) {
    console.error('Error inicializando Consul:', error);
  }

  // RESTO DE CONFIGURACIONES DE MIDDLEWARE 
  // ... tu lógica de autenticación, autorización, etc.

  return NextResponse.next();
}