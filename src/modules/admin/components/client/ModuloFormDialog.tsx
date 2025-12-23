
"use client";

import React, { useState, useEffect } from "react";
import { Dialog } from "@/global/components/ui/Dialog";
import { Button } from "@/global/components/ui/Button";
import { Input } from "@/global/components/ui/Input";
import { Alert, AlertDescription } from "@/global/components/ui/Alert";
import { Package, Save, X } from "lucide-react";
import { Modulo, CreateModuloData, UpdateModuloData } from "../../actions/modulos";
import { useToast } from "@/global/components/ui/Toast";

interface ModuloFormDialogProps {
  open: boolean;
  onClose: () => void;
  modulo: Modulo | null;
  onSubmit: (data: CreateModuloData | UpdateModuloData) => Promise<void>;
}

export function ModuloFormDialog({ open, onClose, modulo, onSubmit }: ModuloFormDialogProps) {
  const [formData, setFormData] = useState<CreateModuloData>({
    codigo: "",
    nombre: "",
    descripcion: "",
    activo: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const { addToast } = useToast();

  useEffect(() => {
    if (open) {
      if (modulo) {
        setFormData({
          codigo: modulo.codigo,
          nombre: modulo.nombre,
          descripcion: modulo.descripcion || "",
          activo: modulo.activo,
        });
      } else {
        setFormData({
          codigo: "",
          nombre: "",
          descripcion: "",
          activo: true,
        });
      }
      setError(null);
      setFieldErrors({});
    }
  }, [open, modulo]);

  const handleChange = (field: keyof CreateModuloData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (loading) return;

    try {
      setLoading(true);
      setError(null);
      setFieldErrors({});

      await onSubmit(formData);
    } catch (err: any) {
      addToast({
        variant: "destructive",
        title: "Error al guardar",
        description: "Error al guardar el módulo",
      });
      
      if (err.message.includes("unique") || err.message.includes("duplicado")) {
        setFieldErrors({ codigo: "Este código ya está en uso" });
      } else if (err.message.includes("validation") || err.message.includes("validación")) {
        setError("Por favor verifica los datos ingresados");
      } else {
        setError(err.message || "Error al guardar el módulo");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} size="md">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center gap-3">
          <Package className="h-6 w-6 text-blue-600" />
          <div>
            <h2 className="text-xl font-semibold">
              {modulo ? "Editar Módulo" : "Crear Módulo"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {modulo 
                ? "Modifica los datos del módulo"
                : "Completa los datos del nuevo módulo"
              }
            </p>
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Código <span className="text-red-500">*</span>
            </label>
            <Input
              value={formData.codigo}
              onChange={(e) => handleChange("codigo", e.target.value)}
              placeholder="Ej: usuarios, roles, permisos"
              className={fieldErrors.codigo ? "border-red-500" : ""}
              required
            />
            {fieldErrors.codigo && (
              <p className="text-red-500 text-xs mt-1">{fieldErrors.codigo}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Nombre <span className="text-red-500">*</span>
            </label>
            <Input
              value={formData.nombre}
              onChange={(e) => handleChange("nombre", e.target.value)}
              placeholder="Ej: Gestión de Usuarios"
              className={fieldErrors.nombre ? "border-red-500" : ""}
              required
            />
            {fieldErrors.nombre && (
              <p className="text-red-500 text-xs mt-1">{fieldErrors.nombre}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">
              Descripción
            </label>
            <Input
              value={formData.descripcion}
              onChange={(e) => handleChange("descripcion", e.target.value)}
              placeholder="Descripción del módulo (opcional)"
              className={fieldErrors.descripcion ? "border-red-500" : ""}
            />
            {fieldErrors.descripcion && (
              <p className="text-red-500 text-xs mt-1">{fieldErrors.descripcion}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Estado</label>
            <select
              value={formData.activo.toString()}
              onChange={(e) => handleChange("activo", e.target.value === "true")}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="true">Activo</option>
              <option value="false">Inactivo</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            <X className="h-4 w-4 mr-2" />
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            {modulo ? "Actualizar" : "Crear"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
