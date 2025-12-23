"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HomeScreenDisplay } from "@/modules/home/components/HomeScreen";
import {
  getActiveHomeScreen,
} from "@/modules/admin/actions/home-screens";
import { useToast } from "@/global/components/ui/Toast";
import { CookieMaxAge } from "@/constants/browser-variables";

export default function Home() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [screenData, setScreenData] = useState<any>(null);
  const { addToast } = useToast();

  useEffect(() => {
    const checkAuthentication = async () => {
      const token = localStorage.getItem("auth_token");

      if (!token) {
        // No hay token, limpiar cookie y redirigir al login
        document.cookie = `auth_token=; path=/; max-age=${CookieMaxAge.DELETE}`;
        router.push("/auth/login");
        return;
      }

      // Si hay token, marcar como autenticado y cargar datos
      setIsAuthenticated(true);
      await loadScreenData();
    };

    const loadScreenData = async () => {
      try {
        const screenResponse = await getActiveHomeScreen();
        setScreenData(screenResponse.data);
      } catch (error) {
        addToast({
          title: "Error",
          description: "No se pudo cargar la información de la pantalla principal.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthentication();
  }, [router]);

  // Mostrar loading mientras verifica autenticación
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-lg font-medium">Cargando...</p>
        </div>
      </div>
    );
  }

  // Si no está autenticado, no mostrar nada (ya se redirigió)
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-xl font-bold">Sistema Sancionatorio</h1>
        <p className="text-muted-foreground mt-2">
          Servicio Agrícola y Ganadero - SAG
        </p>
      </div>

      <HomeScreenDisplay screenData={screenData} />
    </div>
  );
}
