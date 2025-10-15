"use client";

import React, { useState, useEffect } from "react";
import { Dialog } from "@/global/components/ui/Dialog";
import { Button } from "@/global/components/ui/Button";
import { Input } from "@/global/components/ui/Input";
import { Select } from "@/global/components/ui/Select";
import { Checkbox } from "@/global/components/ui/Checkbox";
import { Alert, AlertDescription } from "@/global/components/ui/Alert";
import { Permiso } from "../../actions/permisos";
import { Modulo } from "../../actions/modulos";
import { Accion, getAccionesActivas } from "../../actions/acciones";
import { Shield } from "lucide-react";
import ErrorMessage from "@/global/components/ui/ErrorMessage";

interface PermisoFormDialogProps {
  open: boolean;
  onClose: () => void;
  permiso: Permiso | null;
  modulos: Modulo[];
  onSubmit: (data: any) => Promise<void>;
}

interface FormData {
  codigo: string;
  nombre: string;
  descripcion: string;
  moduloId: number;
  accionId?: number;
  activo: boolean;
}

export function PermisoFormDialog({
  open,
  onClose,
  permiso,
  modulos,
  onSubmit,
}: PermisoFormDialogProps) {
  const [formData, setFormData] = useState<FormData>({
    codigo: "",
    nombre: "",
    descripcion: "",
    moduloId: 0,
    accion: "",
    activo: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [acciones, setAcciones] = useState<Accion[]>([]);

  const validateForm = () => {
    console.log("Validating form...");
    if (!formData.nombre) {
      setErrors((prev) => ({ ...prev, nombre: "El nombre es requerido" }));
      return false;
    }
    if (!formData.moduloId) {
      setErrors((prev) => ({ ...prev, moduloId: "El módulo es requerido" }));
      return false;
    }
    if (!formData.accionId) {
      setErrors((prev) => ({ ...prev, accionId: "La acción es requerida" }));
      return false;
    }
    if (!formData.codigo) {
      setErrors((prev) => ({ ...prev, codigo: "El código es requerido" }));
      return false;
    }
    return true;
  };

  const resetForm = () => {
    console.log("🔄 Reseteando formulario...");
    setFormData({
      codigo: "",
      nombre: "",
      descripcion: "",
      moduloId: 0,
      accionId: undefined,
      activo: true,
    });
    setErrors({});
    console.log("✅ Formulario reseteado");
  };

  useEffect(() => {
    console.log(permiso);
    if (permiso) {
      setFormData({
        codigo: permiso.codigo,
        nombre: permiso.nombre,
        descripcion: permiso.descripcion || "",
        moduloId: permiso.moduloId,
        accionId: permiso.accionId,
        activo: permiso.activo,
      });
    } else {
      setFormData({
        codigo: "",
        nombre: "",
        descripcion: "",
        moduloId: 0,
        accionId: undefined,
        activo: true,
      });
    }
    setError(null);
    setFieldErrors({});
  }, [permiso, open]);

  const parseValidationErrors = (
    errorResponse: any,
  ): Record<string, string> => {
    const errors: Record<string, string> = {};

    console.log("🔍 Parseando errores de validación:", errorResponse);

    if (errorResponse?.errores) {
      for (const field in errorResponse.errores) {
        errors[field] = errorResponse.errores[field];
        console.log(
          `📝 Error parseado - Campo: ${field}, Mensaje: ${errorResponse.errores[field]}`,
        );
      }
    }

    console.log("📋 Errores parseados:", errors);
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      console.log("📤 Enviando datos del formulario:", formData);
      const result = await onSubmit(formData);
      console.log("✅ Respuesta del onSubmit:", result);

      resetForm();
      console.log("✅ Formulario reseteado exitosamente");
    } catch (error: any) {
      console.error("🚨 Error en formulario:", error);
      console.error("🚨 Tipo de error:", typeof error);
      console.error("🚨 Propiedades del error:", Object.keys(error));

      if (error.status === 422 && error.errores) {
        console.log("🔍 Parseando errores de validación:", error);

        const parsedErrors = parseValidationErrors(error);
        setErrors(parsedErrors);

        // Mostrar mensaje general si existe
        if (error.msg) {
          setError(error.msg);
        }
      } else {
        setError("Error inesperado al procesar la solicitud");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: keyof FormData, value: any) => {
    // No permitir cambios manuales en el código
    if (field === "codigo") {
      return;
    }

    setFormData((prev) => ({ ...prev, [field]: value }));

    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }

    if (error) {
      setError(null);
    }

    if (field === "moduloId" || field === "accionId") {
      const newModuloId = field === "moduloId" ? value : formData.moduloId;
      const newAccionId = field === "accionId" ? value : formData.accionId;

      const moduloSeleccionado = modulos.find((m) => m.id === newModuloId);
      const accionSeleccionada = acciones.find((a) => a.id === newAccionId);
      
      const moduloNombreParaCodigo = moduloSeleccionado ? moduloSeleccionado.codigo : "";
      const accionNombreParaCodigo = accionSeleccionada ? accionSeleccionada.nombre.toLowerCase() : "";

      if (moduloNombreParaCodigo && accionNombreParaCodigo) {
        const nuevoCodigo = `${moduloNombreParaCodigo}_${accionNombreParaCodigo}`;
        setFormData((prev) => ({
          ...prev,
          codigo: nuevoCodigo,
          ...(field === "moduloId" ? { moduloId: newModuloId } : {}),
          ...(field === "accionId" ? { accionId: newAccionId } : {}),
        }));
        if (fieldErrors["codigo"]) {
          setFieldErrors((prev) => ({ ...prev, codigo: "" }));
        }
      } else {
        setFormData((prev) => ({
          ...prev,
          codigo: "",
          ...(field === "moduloId" ? { moduloId: newModuloId } : {}),
          ...(field === "accionId" ? { accionId: newAccionId } : {}),
        }));
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    handleChange(id as keyof FormData, value);
  };

  const handleModuloChange = (value: string) => {
    const moduloId = value ? parseInt(value, 10) : 0;
    handleChange("moduloId", moduloId);
  };

  const handleAccionChange = (value: string) => {
    handleChange("accion", value);
  };

  useEffect(() => {
    console.log("🔄 Cargando permiso para edición:", permiso);
    if (open && permiso) {
      setFormData({
        codigo: permiso.codigo || "",
        nombre: permiso.nombre || "",
        descripcion: permiso.descripcion || "",
        moduloId: permiso.moduloId,
        accionId: permiso.accionId,
        activo: permiso.activo ?? true,
      });
      setErrors({});
    } else if (open && !permiso) {
      console.log("🆕 Abriendo formulario para nuevo permiso");
      resetForm();
    } else if (!open) {
      console.log("🚪 Diálogo cerrado, limpiando estado");
      resetForm();
    }
  }, [open, permiso, modulos]);

  useEffect(() => {
    console.log("🔍 Estado del diálogo changed:", { open, isSubmitting });
  }, [open, isSubmitting]);

  useEffect(() => {
    const loadAcciones = async () => {
      try {
        const response = await getAccionesActivas();
        setAcciones(response.data);
      } catch (err) {
        console.error("❌ Error cargando acciones:", err);
        setError("Error al cargar las acciones");
      }
    };

    if (open) {
      loadAcciones();
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={onClose} size="md">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center gap-3">
          <Shield className="h-6 w-6 text-blue-600" />
          <div>
            <h2 className="text-xl font-semibold">
              {permiso ? "Editar Permiso" : "Crear Permiso"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {permiso
                ? "Modifica los datos del permiso"
                : "Completa los datos del nuevo permiso"}
            </p>
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">
              Nombre <span className="text-red-500">*</span>
            </label>
            <Input
              id="nombre"
              value={formData.nombre}
              onChange={(e) => handleChange("nombre", e.target.value)}
              placeholder="Ej: Listar Usuarios"
              className={
                errors.nombre
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                  : ""
              }
              required
              maxLength={150}
            />
            <ErrorMessage mensaje={errors.nombre} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Módulo <span className="text-red-500">*</span>
            </label>
            <Select
              value={formData.moduloId.toString()}
              onChange={(e) => {
                const value = e.target ? parseInt(e.target.value, 10) : e;
                handleChange("moduloId", value);
              }}
              className={
                errors.moduloId
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                  : ""
              }
              required
            >
              <option value="0">Seleccionar módulo</option>
              {modulos.map((modulo) => (
                <option key={modulo.id} value={modulo.id.toString()}>
                  {modulo.nombre}
                </option>
              ))}
            </Select>
            <ErrorMessage mensaje={errors.moduloId} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Acción <span className="text-red-500">*</span>
            </label>
            <Select
              value={formData.accionId?.toString() || ""}
              onChange={(e) => {
                const value = e.target ? e.target.value : e;
                handleChange("accionId", value ? Number(value) : undefined);
              }}
              className={
                errors.accionId
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                  : ""
              }
              required
            >
              <option value="">Seleccionar acción</option>
              {acciones.map((accion) => (
                <option key={accion.id} value={accion.id}>
                  {accion.nombre}
                </option>
              ))}
            </Select>
            <ErrorMessage mensaje={errors.accionId} />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">
              Código <span className="text-red-500">*</span>
            </label>
            <Input
              id="codigo"
              value={formData.codigo}
              placeholder="Se genera automáticamente"
              className={`bg-gray-50 text-gray-600 cursor-not-allowed ${
                errors.codigo
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                  : ""
              }`}
              readOnly
              disabled
              required
            />
            <ErrorMessage mensaje={errors.codigo} />
            <p className="text-xs text-muted-foreground mt-1">
              El código se genera automáticamente al seleccionar módulo y acción
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Descripción
            </label>
            <Input
              id="descripcion"
              value={formData.descripcion}
              onChange={(e) => handleChange("descripcion", e.target.value)}
              placeholder="Descripción del permiso (opcional, mínimo 3 caracteres)"
              className={
                errors.descripcion
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                  : ""
              }
            />
            <ErrorMessage mensaje={errors.descripcion} />
          </div>

          <div className="flex items-center space-x-2 mt-4">
            <Checkbox
              id="activo"
              checked={formData.activo}
              onCheckedChange={(checked) => handleChange("activo", checked === true)}
              disabled={loading || isSubmitting}
            />
            <label htmlFor="activo" className="text-sm font-medium cursor-pointer">
              Permiso activo
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button variant="outline" onClick={onClose} disabled={loading || isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" disabled={loading || isSubmitting}>
            {loading || isSubmitting ? "Guardando..." : permiso ? "Actualizar" : "Crear"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}