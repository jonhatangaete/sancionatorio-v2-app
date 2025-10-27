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
    id: "roles",
    label: "Roles",
    icon: <Users className="w-4 h-4" />,
    href: "/roles",
  },
  {
    id: "admin",
    label: "Admin",
    icon: <FileText className="w-4 h-4" />,
    href: "/admin",
    children: [
      {
        id: "permisos",
        label: "Permisos",
        icon: <Shield className="w-4 h-4" />,
        href: "/admin/permisos",
      },
      {
        id: "regiones",
        label: "Regiones, Provincias y Comunas",
        icon: <FileText className="w-4 h-4" />,
        href: "/admin/regiones",
      },
      {
        id: "oficinas",
        label: "Oficinas sectoriales y Direcciones regionales",
        icon: <Building className="w-4 h-4" />,
        href: "/admin/oficinas",
      },
      {
        id: "home-screens",
        label: "Pantallas de Home",
        icon: <Home className="w-4 h-4" />,
        href: "/admin/home-screens",
      },
      {
        id: "plantillas",
        label: "Plantillas",
        icon: <FileText className="w-4 h-4" />,
        href: "/admin/plantillas",
      },
    ],
  },
  {
    id: "modulos",
    label: "Mantenimiento de Módulos",
    icon: <Package className="w-4 h-4" />,
    href: "/admin/modulos",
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
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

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
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3333";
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
    const isActive = pathname === item.href;
    const isExpanded = expandedItems.includes(item.id);
    const hasChildren = item.children && item.children.length > 0;

    return (
      <div key={item.id} className={cn("", level > 0 && "ml-4")}>
        <div
          className={cn(
            "flex items-center justify-between w-full px-3 py-2 text-sm rounded-md transition-colors cursor-pointer",
            isActive
              ? "bg-blue-600 text-white"
              : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700",
          )}
          onClick={() => {
            if (hasChildren) {
              toggleExpanded(item.id);
            }
          }}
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
                "w-4 h-4 transition-transform",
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
          "fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Logo */}
        <div className="flex items-center px-4 py-8 border-b dark:border-gray-700">
          <div className="flex items-center justify-center w-full">
            <img
              src="/sag-logo.png"
              alt="SAG - Ministerio de Agricultura"
              className="h-20 w-auto object-contain"
              style={{ maxWidth: "100%" }}
              onError={(e) => {
                console.error("Error loading logo from /sag-logo.png");
              }}
            />
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {sidebarItems.map((item) => renderSidebarItem(item))}
        </nav>

        {/* User section */}
        <div className="border-t dark:border-gray-700 p-4">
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
          <div className="flex items-center justify-between px-4 py-4">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                {sidebarOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
              <h1 className="ml-4 text-xl font-semibold text-gray-900 dark:text-white">
                Sistema Sancionatorio
              </h1>
            </div>
            <div className="flex items-center gap-4">
              {/* Notifications */}
              <Button
                variant="ghost"
                size="icon"
                className="relative text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">
                  1
                </span>
              </Button>

              {/* Theme Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="relative text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                title={
                  theme === "light"
                    ? "Cambiar a modo oscuro"
                    : "Cambiar a modo claro"
                }
              >
                {theme === "light" ? (
                  <Moon className="h-5 w-5" />
                ) : (
                  <Sun className="h-5 w-5" />
                )}
              </Button>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2 text-gray-700 dark:text-gray-200"
                  >
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                      <User className="h-4 w-4 text-primary-foreground" />
                    </div>
                    <span className="text-sm font-medium">
                      {userName}
                    </span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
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
        <main className="p-6">{children}</main>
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
