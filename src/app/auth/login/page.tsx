"use client";

import { Button } from "@/global/components/ui/Button";
import { Card } from "@/global/components/ui/Card";
import { useToast } from "@/global/components/ui/Toast";
import { useState } from "react";
import { useEnvHeader } from "@/global/hooks/useEnvHeader";


// const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export default function LoginPage() {
  const { data, loading, error, refetch } = useEnvHeader("API_BASE_URL");

  console.log(data?.envToObtain);

  if (loading) {
    return <div>Cargando configuración del entorno...</div>;
  }

  // if (error) {
  //   return (
  //     <div className="text-red-500">
  //       Error: {error}
  //       <button 
  //         onClick={refetch}
  //         className="ml-2 px-2 py-1 bg-blue-500 text-white rounded"
  //       >
  //         Reintentar
  //       </button>
  //     </div>
  //   );
  // }
  const { addToast } = useToast();
  // const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    try {
      // setIsLoading(true);

      // Redirigir al endpoint de login
      window.location.href = `${data?.envToObtain}/api/v1/auth/login`;
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      addToast({
        title: "Error",
        description: "No se pudo iniciar sesión. Por favor intente nuevamente.",
        variant: "destructive",
      });
      // setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">Sistema Sancionatorio</h1>
            <p className="text-muted-foreground">
              Servicio Agrícola y Ganadero - SAG
            </p>
          </div>

          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Inicie sesión con sus credenciales institucionales
            </p>

            <Button
              onClick={handleLogin}
              disabled={loading}
              size="lg"
              className="w-full"
            >
              {loading ? "Redirigiendo..." : "Iniciar sesión"}
            </Button>
          </div>

          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              Al iniciar sesión, será redirigido a la página de autenticación
              institucional
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
