"use client";

import { usePathname } from "next/navigation";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/global/context/ThemeContext";
import { Layout } from "@/global/components/ui/Layout";
import { ToastProvider, useToast } from "@/global/components/ui/Toast";
import { ConfigProvider } from "@/global/context/ConfigContext";
import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useInactivityTimeout } from "@/global/hooks/useInactivityTimeout";
import { UserProvider } from "@/global/context/UserContext";
import { initializeConsulOnce } from "@/global/lib/consulInit";
import { useEnvHeader } from "@/global/hooks/useEnvHeader";
import { getEnvHeader } from "@/global/services/consulActions";
import { CookieMaxAge } from "@/constants/browser-variables";

export const dynamic = "force-dynamic";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

function InactivityHandler({
  children,
  isAuthRoute,
}: {
  children: React.ReactNode;
  isAuthRoute: boolean;
}) {
  const router = useRouter();
  const { addToast } = useToast();
  const warningToastIdRef = useRef<string | null>(null);
  const isAuthRouteRef = useRef(isAuthRoute);

  // Mantener la referencia actualizada
  useEffect(() => {
    isAuthRouteRef.current = isAuthRoute;
  }, [isAuthRoute]);

  // Handler para cerrar sesión - memoizado con useRef para evitar re-renders
  const handleLogout = useCallback(() => {
    // Limpiar localStorage
    localStorage.removeItem("auth_token");

    // Limpiar cookie
    document.cookie = `auth_token=; path=/; max-age=${CookieMaxAge.DELETE}`;

    // // Redirigir al login
    // router.push("/auth/login");
    const apiUrl = getEnvHeader("API_BASE_URL");
    const frontendUrl = window.location.origin;

    // Redirigir al endpoint de logout con la URL de redirección
    window.location.href = `${apiUrl}/api/v1/auth/logout?redirect_uri=${encodeURIComponent(frontendUrl)}`;
  }, [router]);

  // Handler para mostrar advertencia - usar useRef para evitar dependencias
  const handleWarning = useCallback(() => {
    if (!isAuthRouteRef.current) {
      const toastId = `inactivity-warning-${Date.now()}`;
      warningToastIdRef.current = toastId;
      addToast({
        id: toastId,
        title: "⚠️ Advertencia de inactividad",
        description:
          "Tu sesión se cerrará en 3 minutos por inactividad. Mueve el mouse o presiona una tecla para continuar.",
        variant: "destructive",
      });
    }
  }, [addToast]);

  // Handler para limpiar advertencia cuando hay actividad
  const handleActivityAfterWarning = useCallback(() => {
    if (warningToastIdRef.current) {
      const toastElement = document.querySelector(
        `[data-toast-id="${warningToastIdRef.current}"]`,
      );
      if (toastElement) {
        toastElement.remove();
      }
      warningToastIdRef.current = null;
    }
  }, []);

  // Handler para timeout - usar useRef para evitar dependencias
  const handleTimeout = useCallback(() => {
    if (!isAuthRouteRef.current) {
      addToast({
        title: "Sesión cerrada",
        description: "Tu sesión se cerró por inactividad.",
        variant: "destructive",
      });
      handleLogout();
    }
  }, [addToast, handleLogout]);

  // Configurar timeout de inactividad
  // Advertencia a los 15 minutos, cierre a los 18 minutos
  useInactivityTimeout({
    warningTimeout: 15 * 60 * 1000, // 1 minuto para pruebas (15 minutos en producción)
    timeout: 18 * 60 * 1000, // 3 minutos para pruebas (18 minutos adicionales)
    onWarning: handleWarning,
    onActivityAfterWarning: handleActivityAfterWarning,
    onTimeout: handleTimeout,
  });

  // Cerrar sesión al cerrar la pestaña o navegador
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (!isAuthRoute) {
        // Limpiar localStorage
        localStorage.removeItem("auth_token");

        // Limpiar cookie
        document.cookie = `auth_token=; path=/; max-age=${CookieMaxAge.DELETE}`;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isAuthRoute]);

  return <>{children}</>;
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [apiBaseUrl, setApiBaseUrl] = useState<string>("");
  const [arcgis, setArcgis] = useState<string | null | undefined>("");
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const { data } = useEnvHeader("API_BASE_URL");

  // Cargar la configuración desde las variables de entorno del cliente
  // Corregir el useEffect
  useEffect(() => {
    const loadConfig = async () => {
      try {
        // En el cliente, usar variables de entorno públicas de Next.js
        const consul = await getEnvHeader("URL_BASE_ARCGIS");
        const baseUrl = data?.envToObtain ? data?.envToObtain : "";
        setApiBaseUrl(baseUrl);
        setArcgis(consul?.envToObtain);
      } catch (error) {}
    };
    loadConfig();
  }, []); // Array de dependencias vacío para ejecutar solo una vez

  // Rutas que no necesitan el Layout completo (sidebar, navbar, etc.)
  const authRoutes = [
    "/auth/login",
    "/auth/login-email",
    "/auth/fake-login",
    "/auth/success",
    "/auth/error",
  ];
  const isAuthRoute = authRoutes.includes(pathname);

  // Verificar autenticación en el cliente
  useEffect(() => {
    if (isAuthRoute) {
      setIsCheckingAuth(false);
      return;
    }

    // Verificar si hay token
    const token = localStorage.getItem("auth_token");
    const cookieToken = document.cookie
      .split("; ")
      .find((row) => row.startsWith("auth_token="))
      ?.split("=")[1];

    if (!token && !cookieToken) {
      router.push("/auth/login");
    } else {
      setIsCheckingAuth(false);
    }
  }, [pathname, isAuthRoute, router]);

  // Handler para cerrar sesión (usado por el Layout)
  const handleLogout = useCallback(() => {
    // Limpiar localStorage
    localStorage.removeItem("auth_token");

    // Limpiar cookie
    document.cookie = `auth_token=; path=/; max-age=${CookieMaxAge.DELETE}`;

    // // Redirigir al login
    const apiUrl = data?.envToObtain;
    const frontendUrl = window.location.origin;

    // Redirigir al endpoint de logout con la URL de redirección
    window.location.href = `${apiUrl}/api/v1/auth/logout?redirect_uri=${encodeURIComponent(frontendUrl)}`;
  }, [router]);

  return (
    <html lang="es">
      <head>
        <link rel="stylesheet" href={`${arcgis}/esri/themes/light/main.css`} />
        <script src={`${arcgis}/`}></script>
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ConfigProvider apiBaseUrl={apiBaseUrl}>
          <ThemeProvider>
            <ToastProvider>
              <InactivityHandler isAuthRoute={isAuthRoute}>
                <UserProvider>
                  {isCheckingAuth && !isAuthRoute ? (
                    <div className="min-h-screen flex items-center justify-center">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 dark:border-gray-100 mx-auto"></div>
                        <p className="mt-4 text-gray-600 dark:text-gray-400">
                          Verificando autenticación...
                        </p>
                      </div>
                    </div>
                  ) : isAuthRoute ? (
                    children
                  ) : (
                    <Layout onLogout={handleLogout}>{children}</Layout>
                  )}
                </UserProvider>
              </InactivityHandler>
            </ToastProvider>
          </ThemeProvider>
        </ConfigProvider>
      </body>
    </html>
  );
}
