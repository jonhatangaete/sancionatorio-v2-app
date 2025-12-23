"use client";

import { Button } from "@/global/components/ui/Button";
import { Card } from "@/global/components/ui/Card";
import { Input } from "@/global/components/ui/Input";
import { useToast } from "@/global/components/ui/Toast";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { getUserContext } from "@/global/context/UserContext";
import { useEnvHeader } from "@/global/hooks/useEnvHeader";
import { CookieMaxAge } from "@/constants/browser-variables";

export default function FakeLoginPage() {
  const { data, loading, error, refetch } = useEnvHeader("API_BASE_URL");
  const API_BASE_URL = data?.envToObtain ?? process.env.NEXT_PUBLIC_API_BASE_URL;
  const { addToast } = useToast();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [estaCargando, setEstaCargando] = useState(false);
  const { recargarUsuario } = getUserContext();

  const handleLoginByEmail = async () => {
    try {
      if (!email) {
        addToast({
          title: "Error",
          description: "Por favor ingrese un email",
          variant: "destructive",
        });
        return;
      }

      setEstaCargando(true);

      const response = await fetch(`${API_BASE_URL}/api/v1/auth/login-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        const token = data.data.token;

        // Guardar el token en localStorage (para uso en el cliente)
        localStorage.setItem("auth_token", token);
        await recargarUsuario();

        // Guardar token en cookie (para uso en el middleware)
        // Nota: HttpOnly no se puede establecer desde JavaScript del cliente
        // pero SameSite y Secure sí mejoran la seguridad
        const isProduction = window.location.protocol === "https:";
        document.cookie = `auth_token=${token}; path=/; max-age=${CookieMaxAge.AUTH_TOKEN}; SameSite=Strict${isProduction ? "; Secure" : ""}`;

        // Redirigir a la página principal
        router.push("/");
      } else {
        addToast({
          title: "Error",
          description: data.message || "No se pudo iniciar sesión",
          variant: "destructive",
        });
        setEstaCargando(false);
      }
    } catch (error) {
      addToast({
        title: "Error",
        description: "No se pudo conectar con el servidor",
        variant: "destructive",
      });
      setEstaCargando(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleLoginByEmail();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">Fake Login</h1>
            <p className="text-muted-foreground">Sistema Sancionatorio - SAG</p>
          </div>

          <div className="space-y-4">
            <div className="text-left">
              <label htmlFor="email" className="block text-sm font-medium mb-2">
                Correo electrónico
              </label>
              <Input
                id="email"
                type="email"
                placeholder="usuario@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={estaCargando}
                className="w-full"
              />
            </div>

            <Button
              onClick={handleLoginByEmail}
              disabled={estaCargando || !email}
              size="lg"
              className="w-full"
            >
              {estaCargando ? "Iniciando sesión..." : "Iniciar sesión"}
            </Button>
          </div>

          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              Modo de desarrollo: acceso mediante email sin validación SSO
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
