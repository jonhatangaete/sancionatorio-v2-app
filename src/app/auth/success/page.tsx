"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/global/components/ui/Toast";

export default function AuthSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addToast } = useToast();
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    const token = searchParams.get('token');
    const state = searchParams.get('state');

    if (token) {
      // Guardar el token en localStorage (para uso en el cliente)
      localStorage.setItem('auth_token', token);
      // Guardar token en cookie (para uso en el middleware)
      const isProduction = window.location.protocol === 'https:';
      document.cookie = `auth_token=${token}; path=/; max-age=7200; SameSite=Strict${isProduction ? '; Secure' : ''}`;

      addToast({
        title: 'Éxito',
        description: 'Sesión iniciada correctamente',
        variant: 'default',
      });

      // Redirigir al home después de 1 segundo
      setTimeout(() => {
        router.push('/');
      }, 1000);
    } else {
      addToast({
        title: 'Error',
        description: 'No se recibió el token de autenticación',
        variant: 'destructive',
      });

      setTimeout(() => {
        router.push('/auth/login');
      }, 2000);
    }

    setIsProcessing(false);
  }, [searchParams, router, addToast]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="text-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        <p className="text-lg font-medium">
          {isProcessing ? 'Procesando autenticación...' : 'Redirigiendo...'}
        </p>
      </div>
    </div>
  );
}