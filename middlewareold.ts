
import { initializeConsulOnce } from "@/global/lib/consulInit";
import { NextRequest, NextResponse } from "next/server";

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
     console.log('app/middleware')
    await initializeConsulOnce();
  } catch (error) {
    console.error("Error inicializando Consul:", error);
  }
  console.log('Middleware ejecutándose para:', request.nextUrl.pathname)

  const { pathname } = request.nextUrl;

  // Rutas públicas que no requieren autenticación
  const publicRoutes = [
    "/auth/login",
    "/auth/login-email",
    "/auth/fake-login",
    "/auth/success",
    "/auth/error",
  ];

  // Si es una ruta de API, permitir el acceso
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // Si es una ruta pública, permitir el acceso
  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Para rutas protegidas, verificar autenticación mediante cookie
  const authToken = request.cookies.get("auth_token");

  if (!authToken?.value) {
    // No hay token, redirigir al login
    console.log(`[Middleware] ⛔ Redirigiendo ${pathname} a /auth/login - No hay token`);
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    return NextResponse.redirect(url);
  }

  // Verificar que el token no esté vacío
  if (authToken.value.trim() === "") {
    console.log(`[Middleware] ⛔ Redirigiendo ${pathname} a /auth/login - Token vacío`);
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    return NextResponse.redirect(url);
  }

  // Si hay token válido, permitir el acceso
  console.log(`[Middleware] ✅ Permitiendo acceso a ${pathname} - Token presente`);
  return NextResponse.next();
}
