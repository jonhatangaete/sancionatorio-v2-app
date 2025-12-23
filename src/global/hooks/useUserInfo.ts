"use client";

import { useCallback, useEffect, useState } from "react";
import { getUserProfile } from "@/modules/auth/actions/auth";
import { UserProfile } from "../interfaces/usuarios";

import { ToastProvider, useToast } from "@/global/components/ui/Toast";

export function useUserInfo() {
  const [usuario, setUsuario] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();
  const getTokenLocalStorage = () => {
    const llaveAuthTokenLocalStorage = "auth_token";
    return localStorage.getItem(llaveAuthTokenLocalStorage) ?? "";
  };

  const fetchUsuario = useCallback(async () => {
    try {
      setLoading(true);
      const token = getTokenLocalStorage();

      if (!token) {
        setUsuario(null);
        setLoading(false);
        return;
      }

      const respuesta = await getUserProfile(token);
      if (!respuesta) {
        setUsuario(null);
        setLoading(false);

        return;
      }

      setUsuario(respuesta);
    } catch (err) {
      addToast({
        title: "Error",
        description: "Error al obtener la información del usuario.",
        variant: "destructive"
      });
      setUsuario(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsuario();
  }, [fetchUsuario]);

  return { usuario, loading, recargarUsuario: fetchUsuario };
}
