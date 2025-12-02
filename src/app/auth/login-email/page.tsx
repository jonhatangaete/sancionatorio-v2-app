"use client";

import { Button } from "@/global/components/ui/Button";
import { Card } from "@/global/components/ui/Card";
import { Input } from "@/global/components/ui/Input";
import { useToast } from "@/global/components/ui/Toast";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { getUserContext } from "@/global/context/UserContext";
import { useEnvHeader } from "@/global/hooks/useEnvHeader";

export default function LoginEmailPage() {
  const { addToast } = useToast();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { recargarUsuario } = getUserContext();
  const { data: dataAPI } = useEnvHeader("API_BASE_URL");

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

      setIsLoading(true);

      const apiUrl = dataAPI?.envToObtain;

      const response = await fetch(`${apiUrl}/api/v1/auth/login-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Guardar el token en localStorage
        localStorage.setItem("auth_token", data.data.token);
        await recargarUsuario();

        addToast({
          title: "Éxito",
          description: "Sesión iniciada correctamente",
          variant: "default",
        });

        // Redirigir al home
        setTimeout(() => {
          router.push("/");
        }, 1000);
      } else {
        addToast({
          title: "Error",
          description: data.message || "No se pudo iniciar sesión",
          variant: "destructive",
        });
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      addToast({
        title: "Error",
        description: "No se pudo conectar con el servidor",
        variant: "destructive",
      });
      setIsLoading(false);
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
            <h1 className="text-3xl font-bold">Iniciar sesión por Email</h1>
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
                disabled={isLoading}
                className="w-full"
              />
            </div>

            <Button
              onClick={handleLoginByEmail}
              disabled={isLoading || !email}
              size="lg"
              className="w-full"
            >
              {isLoading ? "Iniciando sesión..." : "Iniciar sesión"}
            </Button>
          </div>

          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              Se generará un token de acceso basado en su email registrado
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
