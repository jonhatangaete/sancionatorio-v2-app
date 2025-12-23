"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/global/utils/cn";
import {
  Menu,
  X,
  Home,
  Users,
  FileText,
  Settings,
  Bell,
  User,
  ChevronDown,
  Shield,
  Moon,
  Sun,
  Package,
  MapPin,
  Building,
} from "lucide-react";
import { Button } from "./Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./Collapsible";
import { useTheme } from "@/global/context/ThemeContext";
import { getUserProfile } from "@/modules/auth/actions/auth";
import { useEnvHeader } from "@/global/hooks/useEnvHeader";
import { useToast } from "./Toast";
import { BreakPoint } from "@/constants/breakpoints";

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href: string;
  children?: SidebarItem[];
}

const sidebarItems: SidebarItem[] = [
  {
    id: "inicio",
    label: "Inicio",
    icon: <Home className="w-4 h-4" />,
    href: "/",
  },
  {
    id: "funcionarios-sag",
    label: "Módulo de funcionarios SAG",
    icon: <Users className="w-4 h-4" />,
    href: "/funcionarios-sag",
  },
  {
    id: "roles",
    label: "Módulo de Roles y/o Perfiles",
    icon: <Shield className="w-4 h-4" />,
    href: "/roles",
  },
  {
    id: "admin",
    label: "Módulo de configuración de Parámetros",
    icon: <Settings className="w-4 h-4" />,
    href: "/admin",
    children: [
      {
        id: "entidades-fiscalizables",
        label: "Administrador de Entidades fiscalizables",
        icon: <Building className="w-4 h-4" />,
        href: "/en-desarrollo?module=entidades-fiscalizables",
      },
      {
        id: "sustanciador-inspector",
        label: "Administrador de Sustanciador e inspector",
        icon: <Users className="w-4 h-4" />,
        href: "/en-desarrollo?module=sustanciador-inspector",
      },
      {
        id: "acta-denuncia",
        label: "Administrador de Acta de denuncia y citación",
        icon: <FileText className="w-4 h-4" />,
        href: "/en-desarrollo?module=acta-denuncia",
      },
      {
        id: "regiones",
        label: "Administrador de Regiones, Provincias y Comunas",
        icon: <MapPin className="w-4 h-4" />,
        href: "/admin/regiones",
      },
      {
        id: "oficinas",
        label: "Administrador de oficinas sectoriales",
        icon: <Building className="w-4 h-4" />,
        href: "/admin/oficinas",
      },
      {
        id: "home-screens",
        label: "Administrador de Home Page",
        icon: <Home className="w-4 h-4" />,
        href: "/admin/home-screens",
      },
      {
        id: "plantillas",
        label: "Administrador de Plantillas",
        icon: <FileText className="w-4 h-4" />,
        href: "/admin/plantillas",
      },
      {
        id: "modulos",
        label: "Administrador de Módulos",
        icon: <Package className="w-4 h-4" />,
        href: "/admin/modulos",
      },
      {
        id: "permisos",
        label: "Administrador de Permisos",
        icon: <Shield className="w-4 h-4" />,
        href: "/admin/permisos",
      },
    ],
  },
  {
    id: "denuncias",
    label: "Módulo de Denuncias",
    icon: <FileText className="w-4 h-4" />,
    href: "/denuncias",
    children: [
      {
        id: "proceso-infraccional",
        label: "Proceso Infraccional",
        icon: <FileText className="w-4 h-4" />,
        href: "/denuncias",
      },
      {
        id: "proceso-abreviado",
        label: "Proceso Abreviado",
        icon: <FileText className="w-4 h-4" />,
        href: "/en-desarrollo?module=proceso-abreviado",
      },
    ],
  },
  {
    id: "notificaciones",
    label: "Módulo de Notificaciones electrónicas",
    icon: <Bell className="w-4 h-4" />,
    href: "/en-desarrollo?module=notificaciones",
  },
  {
    id: "reportes",
    label: "Módulo de Reportes",
    icon: <FileText className="w-4 h-4" />,
    href: "/en-desarrollo?module=reportes",
  },
  {
    id: "georreferenciacion",
    label: "Módulo de Georreferenciación",
    icon: <MapPin className="w-4 h-4" />,
    href: "/en-desarrollo?module=georreferenciacion",
  },
];

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState<string>("Usuario");
  const [currentPath, setCurrentPath] = useState<string>("");
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { data } = useEnvHeader("API_BASE_URL");
  const { addToast } = useToast();

  // Actualizar currentPath cuando cambie la ruta
  useEffect(() => {
    if (typeof window !== "undefined") {
      setCurrentPath(window.location.pathname + window.location.search);
    }
  }, [pathname]);

  useEffect(() => {
    // Verificar si hay un token de autenticación y cargar el perfil
    const loadUserProfile = async () => {
      const token = localStorage.getItem("auth_token");
      setIsAuthenticated(!!token);

      if (token) {
        const profile = await getUserProfile(token);
        if (profile && profile.full_name) {
          setUserName(profile.full_name);
        }
      }
    };

    loadUserProfile();
  }, []);

  const handleLogin = () => {
    router.push("/auth/login");
  };

  const handleLogout = async () => {
    // Limpiar todo el localStorage
    localStorage.removeItem("auth_token");
    setIsAuthenticated(false);

    // Llamar al endpoint de logout del backend
    const apiUrl = data?.envToObtain;
    const frontendUrl = window.location.origin;

    // Redirigir al endpoint de logout con la URL de redirección
    window.location.href = `${apiUrl}/api/v1/auth/logout?redirect_uri=${encodeURIComponent(frontendUrl)}`;
  };

  const toggleExpanded = (itemId: string) => {
    setExpandedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId],
    );
  };

  const renderSidebarItem = (item: SidebarItem, level = 0) => {
    const isActive = currentPath === item.href;
    const isExpanded = expandedItems.includes(item.id);
    const hasChildren = item.children && item.children.length > 0;

    const handleItemClick = () => {
      if (hasChildren) {
        toggleExpanded(item.id);
      } else {
        // Actualizar currentPath inmediatamente al hacer clic
        setCurrentPath(item.href);
        // Cerrar sidebar en móviles al hacer clic en un ítem
        if (window.innerWidth < BreakPoint.DESKTOP) {
          setSidebarOpen(false);
        }
      }
    };

    return (
      <div key={item.id} className={cn("", level > 0 && "ml-4")}>
        <div
          className={cn(
            "flex items-center justify-between w-full px-3 py-2 text-sm rounded-md transition-colors cursor-pointer",
            isActive
              ? "bg-blue-600 text-white"
              : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700",
          )}
          onClick={handleItemClick}
        >
          {hasChildren ? (
            <div className="flex items-center flex-1">
              {item.icon}
              <span className="ml-2">{item.label}</span>
            </div>
          ) : (
            <Link href={item.href} className="flex items-center flex-1">
              {item.icon}
              <span className="ml-2">{item.label}</span>
            </Link>
          )}
          {hasChildren && (
            <ChevronDown
              className={cn(
                "w-4 h-4 transition-transform flex-shrink-0",
                isExpanded ? "rotate-180" : "",
              )}
            />
          )}
        </div>
        {hasChildren && isExpanded && (
          <div className="mt-1 space-y-1">
            {item.children?.map((child) => renderSidebarItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 flex flex-col",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Logo */}
        <div className="flex items-center px-4 py-8 border-b dark:border-gray-700 flex-shrink-0">
          <div className="flex items-center justify-center w-full">
            <img
              src="/sag-logo.png"
              alt="SAG - Ministerio de Agricultura"
              className="h-20 w-auto object-contain"
              style={{ maxWidth: "100%" }}
              onError={(e) => {
                addToast({
                  title: "Error",
                  description: "No se pudo cargar el logo del SAG.",
                  variant: "destructive",
                })
              }}
            />
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto max-h-[calc(100vh-13rem)]">
          {sidebarItems.map((item) => renderSidebarItem(item))}
        </nav>

        {/* User section */}
        <div className="border-t dark:border-gray-700 p-4 flex-shrink-0">
          <div
            className="flex items-center cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md p-2 transition-colors"
            onClick={handleLogout}
          >
            <div className="w-8 h-8 bg-gray-400 dark:bg-gray-600 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                Cerrar Sesión
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700">
          <div className="flex items-center justify-between px-3 sm:px-4 py-3 sm:py-4">
            <div className="flex items-center flex-1 min-w-0">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white flex-shrink-0"
              >
                {sidebarOpen ? (
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                ) : (
                  <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
                )}
              </button>
              <h1 className="ml-2 sm:ml-4 text-lg sm:text-2xl font-semibold text-gray-900 dark:text-white truncate">
                Sistema Sancionatorio
              </h1>
            </div>
            <div className="flex items-center gap-1 sm:gap-2 md:gap-4 flex-shrink-0">
              {/* Notifications */}
              <Button
                variant="ghost"
                size="icon"
                className="relative text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white h-8 w-8 sm:h-10 sm:w-10"
              >
                <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="absolute -top-1 -right-1 h-3 w-3 sm:h-4 sm:w-4 bg-red-500 rounded-full text-[10px] sm:text-xs text-white flex items-center justify-center">
                  1
                </span>
              </Button>

              {/* Theme Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="relative text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white h-8 w-8 sm:h-10 sm:w-10"
                title={
                  theme === "light"
                    ? "Cambiar a modo oscuro"
                    : "Cambiar a modo claro"
                }
              >
                {theme === "light" ? (
                  <Moon className="h-4 w-4 sm:h-5 sm:w-5" />
                ) : (
                  <Sun className="h-4 w-4 sm:h-5 sm:w-5" />
                )}
              </Button>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex items-center gap-1 sm:gap-2 text-gray-700 dark:text-gray-200 h-8 sm:h-10 px-2 sm:px-3"
                  >
                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="h-3 w-3 sm:h-4 sm:w-4 text-primary-foreground" />
                    </div>
                    <span className="hidden sm:inline text-xs sm:text-sm font-medium max-w-[100px] md:max-w-[150px] truncate">
                      {userName}
                    </span>
                    <ChevronDown className="h-3 w-3 sm:h-4 sm:w-4 hidden sm:inline" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem className="sm:hidden font-medium">
                    {userName}
                  </DropdownMenuItem>
                  <DropdownMenuItem>Mi Cuenta</DropdownMenuItem>
                  <DropdownMenuItem>Configuración</DropdownMenuItem>
                  <DropdownMenuItem>Ayuda</DropdownMenuItem>
                  {isAuthenticated ? (
                    <DropdownMenuItem
                      className="text-red-500"
                      onClick={handleLogout}
                    >
                      Cerrar Sesión
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem
                      className="text-red-500"
                      onClick={handleLogin}
                    >
                      Cerrar Sesión
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-3 sm:p-4 md:p-6">{children}</main>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
