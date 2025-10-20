import { initializeConsulOnce } from "@/global/lib/consulInit";
import { NextRequest, NextResponse } from "next/server";

// Definición de rutas protegidas por rol
const RUTAS_PROTEGIDAS: { [key: string]: string[] } = {
  "/mantenedores/permisos": ["APT"],
  "/mantenedores/roles": ["APT"],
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

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};

export async function middleware(request: NextRequest) {

  // Inicializar Consul al inicio del middleware si no se ha hecho
  try {
    await initializeConsulOnce();
  } catch (error) {
    console.error("Error inicializando Consul:", error);
  }

  const { pathname } = request.nextUrl;

  // Rutas públicas que no requieren autenticación
  const publicRoutes = [
    "/auth/login",
    "/auth/login-email",
    "/auth/success",
    "/auth/error",
  ];

  // Si es una ruta pública, permitir el acceso
  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Si es una ruta de API, manejar por separado
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // Para rutas protegidas, verificar autenticación en el lado del cliente
  // El middleware no puede acceder a localStorage, por lo que la verificación
  // principal se hace en el componente cliente

  // RESTO DE CONFIGURACIONES DE MIDDLEWARE
  // ... tu lógica de autorización, etc.

  return NextResponse.next();
}
