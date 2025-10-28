"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/global/components/ui/Button";
import { Card } from "@/global/components/ui/Card";
import { AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

function AuthErrorInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const error =
    searchParams.get("error") || "Error de autenticación";
  const message =
    searchParams.get("message") ||
    "Ocurrió un error al intentar iniciar sesión";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center space-y-6">
          <div className="flex justify-center">
            <div className="rounded-full bg-red-100 dark:bg-red-900/20 p-3">
              <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-red-600 dark:text-red-400">
              {error}
            </h1>
            <p className="text-muted-foreground">
              {message}
            </p>
          </div>

          <div className="space-y-3">
            <Button
              onClick={() => router.push("/auth/login")}
              className="w-full"
            >
              Intentar nuevamente
            </Button>

            <Button
              onClick={() => router.push("/")}
              variant="outline"
              className="w-full"
            >
              Volver al inicio
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8 text-center space-y-4">
          <div className="text-lg font-medium">
            Cargando información del error...
          </div>
        </Card>
      </div>
    }>
      <AuthErrorInner />
    </Suspense>
  );
}
