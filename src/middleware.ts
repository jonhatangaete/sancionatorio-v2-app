// app/middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { initializeConsulOnce } from './global/lib/consulInit';

export async function middleware(request: NextRequest) {
  // Inicializar Consul al inicio del middleware si no se ha hecho
  try {
     console.log('app/middleware')
    await initializeConsulOnce();
  } catch (error) {
    console.error("Error inicializando Consul:", error);
  }
}
  export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
