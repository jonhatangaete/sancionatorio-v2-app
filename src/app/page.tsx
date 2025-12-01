"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  Users,
  Shield,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

import { HomeScreenDisplay } from "@/modules/home/components/HomeScreen";
import {
  getActiveHomeScreen,
  getHomeScreens,
} from "@/modules/admin/actions/home-screens";
import { initializeConsulOnce } from "@/global/lib/consulInit";

const stats = [
  {
    title: "Total Procesos",
    value: "1,234",
    icon: <FileText className="w-8 h-8 text-blue-600" />,
    change: "+12%",
    changeType: "positive" as const,
  },
  {
    title: "Usuarios Activos",
    value: "89",
    icon: <Users className="w-8 h-8 text-green-600" />,
    change: "+5%",
    changeType: "positive" as const,
  },
  {
    title: "Procesos Pendientes",
    value: "23",
    icon: <AlertTriangle className="w-8 h-8 text-yellow-600" />,
    change: "-8%",
    changeType: "negative" as const,
  },
  {
    title: "Procesos Completados",
    value: "156",
    icon: <CheckCircle className="w-8 h-8 text-green-600" />,
    change: "+18%",
    changeType: "positive" as const,
  },
];

const quickActions = [
  {
    title: "Ver Perfiles",
    description: "Gestionar perfiles de usuario",
    href: "/perfiles",
    icon: <Shield className="w-6 h-6" />,
    color: "bg-blue-600",
  },
  {
    title: "Reportes",
    description: "Generar reportes del sistema",
    href: "/reportes/proceso-infraccional",
    icon: <BarChart3 className="w-6 h-6" />,
    color: "bg-green-600",
  },
  {
    title: "Configuración",
    description: "Configurar parámetros del sistema",
    href: "/configuracion",
    icon: <TrendingUp className="w-6 h-6" />,
    color: "bg-purple-600",
  },
];

export default function Home() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [screenData, setScreenData] = useState<any>(null);
  

  useEffect(() => {
    const checkAuthentication = async () => {
      const token = localStorage.getItem("auth_token");

      if (!token) {
        // No hay token, limpiar cookie y redirigir al login
        document.cookie = "auth_token=; path=/; max-age=0";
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
        console.error("Error loading screen data:", error);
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
