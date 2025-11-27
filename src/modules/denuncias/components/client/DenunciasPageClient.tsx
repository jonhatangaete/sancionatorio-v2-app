"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/global/components/ui/Button";
import { ProcesoInfraccionalPageClient } from "./ProcesoInfraccionalPageClient";
import { RefreshCw } from "lucide-react";
import { getUserContext } from "@/global/context/UserContext";

export function DenunciasPageClient() {
  const [loading, setLoading] = useState(true);
  const [formView, setFormView] = useState<string>("denuncia");

  const handleFormView = (form: string) => {
    setFormView(form);
  };

  const { user, loading: loadingUser } = getUserContext();

  useEffect(() => {
    setLoading(loadingUser);
    if (!loadingUser && !user) {
      return;
    }
  }, [loadingUser, user]);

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
