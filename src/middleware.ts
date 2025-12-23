// app/middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { initializeConsulOnce } from "./global/lib/consulInit";

export async function middleware(request: NextRequest) {
  // Inicializar Consul al inicio del middleware si no se ha hecho
  try {
    await initializeConsulOnce();
  } catch (error) {
    throw new Error("Error inicializando Consul: " + error);
  }
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
