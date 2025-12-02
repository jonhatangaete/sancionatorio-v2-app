// components/Navbar.tsx
"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
  Menu,
  X,
  Home,
  Shield,
  Users,
  BarChart3,
  Settings,
  LogIn,
  LogOut,
} from "lucide-react";
import { ThemeSwitch } from "../ThemeSwitch";
import { Button } from "./Button";
import { useRouter } from "next/navigation";
import { useEnvHeader } from "@/global/hooks/useEnvHeader";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();
  const { data, loading, error } = useEnvHeader("API_BASE_URL");

  useEffect(() => {
    // Verificar si hay un token de autenticación
    const token = localStorage.getItem("auth_token");
    setIsAuthenticated(!!token);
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

  return (
    <nav className="p-4 bg-white dark:bg-gray-800 text-black dark:text-white flex justify-between items-center">
      <h1 className="text-xl font-bold">Fiscalización</h1>
      <div className="flex space-x-8">
        <Link
          href="/"
          className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
        >
          Inicio
        </Link>
        <Link
          href="/hola-mundo"
          className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
        >
          Hola Mundo
        </Link>
        <Link
          href="/perfiles"
          className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
        >
          Perfiles
        </Link>
      </div>
      <div className="flex items-center gap-2">
        <ThemeSwitch />
        {isAuthenticated ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="hidden md:flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Cerrar sesión
          </Button>
        ) : (
          <Button
            variant="default"
            size="sm"
            onClick={handleLogin}
            className="hidden md:flex items-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            Iniciar sesión
          </Button>
        )}
      </div>
    </nav>
  );
}
