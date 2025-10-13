import Link from "next/link";
import {
  FileText,
  Users,
  Shield,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  CheckCircle
} from "lucide-react";

import { HomeScreenDisplay } from "@/modules/home/components/HomeScreen";
import { getActiveHomeScreen, getHomeScreens } from "@/modules/admin/actions/home-screens";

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
export default async function Home() {
const screenResponse = await getActiveHomeScreen();
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Sistema Sancionatorio</h1>
        <p className="text-muted-foreground mt-2">
          Servicio Agrícola y Ganadero - SAG
        </p>
      </div>

       <HomeScreenDisplay screenData={screenResponse.data} />
    </div>
  );
}