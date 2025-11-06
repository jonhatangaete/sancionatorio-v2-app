"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/global/components/ui/Button";
import { useToast } from "@/global/components/ui/Toast";
import { ProcesoInfraccionalPageClient } from "./ProcesoInfraccionalPageClient";

export function DenunciasPageClient() {
  // const [roles, setRoles] = useState<Rol[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // const [selectedRol, setSelectedRol] = useState<Rol | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isPermisosOpen, setIsPermisosOpen] = useState(false);
  // const [rolToDelete, setRolToDelete] = useState<Rol | null>(null);
  // const [rolForPermisos, setRolForPermisos] = useState<Rol | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const { addToast } = useToast();

  const [formView, setFormView] = useState<string>("denuncia");

  const handleFormView = (form: string) => {
    setFormView(form);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-lg font-bold">Información de Denuncias</h1>
        </div>
      </div>
      <div className="flex">
        <Button onClick={() => handleFormView("proceso_infraccional")}>
          Proceso infraccional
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
