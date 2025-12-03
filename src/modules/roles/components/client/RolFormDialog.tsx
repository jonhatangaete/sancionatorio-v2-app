"use client";

import React, { useState, useEffect } from "react";
import { Dialog } from "@/global/components/ui/Dialog";
import { Button } from "@/global/components/ui/Button";
import { Input } from "@/global/components/ui/Input";
import { Checkbox } from "@/global/components/ui/Checkbox";
import { Rol, createRol, updateRol } from "../../actions/roles";
import { useToast } from "@/global/components/ui/Toast";

interface RolFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    nombre: string;
    descripcion: string;
    activo: boolean;
  }) => Promise<void>;
  rol?: Rol | null;
  isLoading?: boolean;
  onSave: () => void; // Se agregó onSave para recargar la lista
}

export function RolFormDialog({
  open,
  onClose,
  onSubmit,
  rol,
  isLoading = false,
  onSave,
}: RolFormDialogProps) {
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    activo: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { addToast } = useToast();

  // Resetear formulario cuando se abre/cierra o cambia el rol
  useEffect(() => {
    if (open) {
      if (rol) {
        setFormData({
          nombre: rol.nombre,
          descripcion: rol.descripcion || "",
          activo: rol.activo,
        });
      } else {
        setFormData({
          nombre: "",
          descripcion: "",
          activo: true,
        });
      }
      setErrors({});
    }
  }, [open, rol]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = "El nombre es requerido";
    } else if (formData.nombre.length < 2) {
      newErrors.nombre = "El nombre debe tener al menos 2 caracteres";
    } else if (formData.nombre.length > 150) {
      newErrors.nombre = "El nombre no puede exceder 150 caracteres";
    }

    if (formData.descripcion && formData.descripcion.length > 150) {
      newErrors.descripcion = "La descripción no puede exceder 150 caracteres";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const { nombre, descripcion, activo } = formData;

    try {
      await onSubmit(formData);

      addToast({
        title: rol ? "Rol actualizado" : "Rol creado",
        description: rol
          ? "El rol ha sido actualizado exitosamente"
          : "El rol ha sido creado exitosamente",
        variant: "success",
      });

      onClose();
    } catch (error) {
      addToast({
        title: "Error",
        description: "Ocurrió un error al guardar el rol",
        variant: "destructive",
      });
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Limpiar error del campo cuando el usuario empieza a escribir
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={rol ? "Editar Rol" : "Crear Nuevo Rol"}
      maxWidth="md"
      className="overflow-hidden"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Campo Nombre */}
        <div>
          <label htmlFor="nombre" className="block text-sm font-medium mb-2">
            Nombre *
          </label>
          <Input
            id="nombre"
            type="text"
            placeholder="Ingrese el nombre del rol (máximo 150 caracteres)"
            value={formData.nombre}
            onChange={(e) => handleInputChange("nombre", e.target.value)}
            className={errors.nombre ? "border-red-500" : ""}
            disabled={isLoading}
            maxLength={150}
          />
          {errors.nombre && (
            <p className="text-red-500 text-sm mt-1">{errors.nombre}</p>
          )}
        </div>

        {/* Campo Descripción */}
        <div>
          <label
            htmlFor="descripcion"
            className="block text-sm font-medium mb-2"
          >
            Descripción
          </label>
          <textarea
            id="descripcion"
            placeholder="Ingrese una descripción del rol (opcional, máximo 150 caracteres)"
            value={formData.descripcion}
            onChange={(e) => handleInputChange("descripcion", e.target.value)}
            className={`flex min-h-[80px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
              errors.descripcion ? "border-red-500" : ""
            }`}
            disabled={isLoading}
            rows={3}
            maxLength={150}
          />
          {errors.descripcion && (
            <p className="text-red-500 text-sm mt-1">{errors.descripcion}</p>
          )}
        </div>

        {/* Campo Activo */}
        <div className="flex items-center space-x-2">
          <Checkbox
            id="activo"
            checked={formData.activo}
            onCheckedChange={(checked) =>
              handleInputChange("activo", checked === true)
            }
            disabled={isLoading}
          />
          <label
            htmlFor="activo"
            className="text-sm font-medium cursor-pointer"
          >
            Rol activo
          </label>
        </div>

        {/* Botones */}
        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Guardando..." : rol ? "Actualizar" : "Crear"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
