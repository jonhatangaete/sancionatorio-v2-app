"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/global/components/ui/Button";
import { useToast } from "@/global/components/ui/Toast";
import { ProcesoInfraccionalPageClient } from "./ProcesoInfraccionalPageClient";
import { RefreshCw } from "lucide-react";
import EnDesarrolloPage from "@/app/en-desarrollo/page";
import { useUserInfo } from "@/global/hooks/useUserInfo";
import { getUserContext } from "@/global/context/UserContext";

export function DenunciasPageClient() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { addToast } = useToast();

  const [formView, setFormView] = useState<string>("denuncia");

  const handleFormView = (form: string) => {
    setFormView(form);
  };

  const { user, loading: loadingUser } = getUserContext();

  useEffect(() => {
    setLoading(loadingUser);
    if (!loadingUser && !user) {
      // console.log("No hay usuario")
      return;
    }
  }, [loadingUser, user]);

  // useEffect(() => {
  //   const fetchUsuario = async () => {
  //     try {
  //       console.log("loading:", loading);
  //       setLoading(true);
  //       setError(null);
  //       console.log(user);
  //     } catch (err) {
  //       setError("Error de conexión al cargar los roles");
  //       console.error("Error loading roles:", err);
  //     } finally {
  //       // setLoading(false);
  //     }
  //   };
  //   fetchUsuario();
  // }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="h-6 w-6 animate-spin mr-2" />
        <span>Cargando módulo de denuncias..</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-lg font-bold">Información de Denuncias</h1>
        </div>
      </div>
      <div className="flex">
        <Button onClick={() => handleFormView("proceso_infraccional")}>
          Crear denuncia
        </Button>
      </div>
      <div className="flex gap-2 space-y-6 w-full">
        {formView === "proceso_infraccional" && (
          <ProcesoInfraccionalPageClient />
        )}
      </div>
    </div>
  );
}
