"use client";

import { useState, useEffect } from "react";
import { Dialog } from "@/global/components/ui/Dialog";
import { Input } from "@/global/components/ui/Input";
import { Select } from "@/global/components/ui/Select";
import { Button } from "@/global/components/ui/Button";
import { Alert, AlertDescription } from "@/global/components/ui/Alert";
import { RetencionFormData } from "@/global/interfaces/retencion_form_data";
import {
  AMBITOS,
  MATERIAS,
  ATRIBUTOS,
  UNIDADES_MEDIDA,
} from "@/global/interfaces/ambito_materia";

interface DatosRetencionesFormProps {
  open: boolean;
  onClose: () => void;
  onUpdate: (retencion: RetencionFormData) => void;
  onSuccess: (retencion: RetencionFormData) => void;
  retencion: RetencionFormData | null;
  retencionIndex: number | null;
  onFormReset?: () => void;
}

export function DatosRetencionesForm({
  open,
  onClose,
  onSuccess,
  onUpdate,
  retencion,
  retencionIndex,
  onFormReset,
}: DatosRetencionesFormProps) {
  const [formData, setFormData] = useState<RetencionFormData>({
    ambito: "",
    materia: "",
    especieProducto: "",
    nombreComun: "",
    nombreCientifico: "",
    atributo: "",
    unidadMedida: "",
    cantidad: "",
    destinoObservaciones: "",
  });
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (retencion) {
      setFormData(retencion);
      setIsUpdating(true);
    } else {
      setIsUpdating(false);
    }
  }, [retencion, open]);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [materiasDisponibles, setMateriasDisponibles] = useState(MATERIAS);

  useEffect(() => {
    if (formData.ambito) {
      const materiasFiltradas = MATERIAS.filter(
        (m) => m.ambito === formData.ambito,
      );
      setMateriasDisponibles(materiasFiltradas);

      const materiaActualValida = materiasFiltradas.find(
        (m) => m.value === formData.materia,
      );
      if (!materiaActualValida && formData.materia) {
        setFormData((prev) => ({ ...prev, materia: "" }));
      }
    } else {
      setMateriasDisponibles([]);
      setFormData((prev) => ({ ...prev, materia: "" }));
    }
  }, [formData.ambito]);

  const handleChange = (field: keyof RetencionFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.ambito) {
      errors.ambito = "El ámbito es obligatorio";
    }

    if (!formData.materia) {
      errors.materia = "La materia es obligatoria";
    }

    if (!formData.especieProducto.trim()) {
      errors.especieProducto = "La especie/producto es obligatoria";
    }

    if (!formData.nombreComun.trim()) {
      errors.nombreComun = "El nombre común es obligatorio";
    }

    if (!formData.atributo) {
      errors.atributo = "El atributo es obligatorio";
    }

    if (!formData.unidadMedida) {
      errors.unidadMedida = "La unidad de medida es obligatoria";
    }

    if (!formData.cantidad || formData.cantidad === "") {
      errors.cantidad = "La cantidad es obligatoria";
    } else if (Number(formData.cantidad) <= 0) {
      errors.cantidad = "La cantidad debe ser mayor a 0";
    }

    if (formData.destinoObservaciones.length > 1500) {
      errors.destinoObservaciones =
        "Las observaciones no pueden superar los 1500 caracteres";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    setError(null);

    if (!validateForm()) {
      setError("Por favor, corrija los errores en el formulario");
      return;
    }

    try {
      onSuccess(formData);
      handleReset();
    } catch (err) {
      setError("Error al guardar los datos de retención");
    }
  };

  const handleUpdate = async () => {
    setError(null);

    if (!validateForm()) {
      setError("Por favor, corrija los errores en el formulario");
      return;
    }

    try {
      onUpdate(formData);
      handleReset();
      setIsUpdating(false);
    } catch (err) {
      setError("Error al actualizar los datos de retención");
    }
  };

  const handleReset = () => {
    setFormData({
      ambito: "",
      materia: "",
      especieProducto: "",
      nombreComun: "",
      nombreCientifico: "",
      atributo: "",
      unidadMedida: "",
      cantidad: "",
      destinoObservaciones: "",
    });
    setFieldErrors({});
    setError(null);
    setIsUpdating(false);
  };

  const handleClose = () => {
    handleReset();
    if (onFormReset) {
      onFormReset();
    }
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="4xl">
      <div className="space-y-6">
        <div className="border-b pb-4">
          <h2 className="text-xl font-semibold">Formulario de Retenciones</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Complete la información sobre los productos retenidos
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Ámbito <span className="text-red-500">*</span>
            </label>
            <Select
              value={formData.ambito}
              onChange={(e) => handleChange("ambito", e.target.value)}
              className={fieldErrors.ambito ? "border-red-500" : ""}
              required
            >
              <option value="">Seleccione un ámbito</option>
              {AMBITOS.map((ambito) => (
                <option key={ambito.value} value={ambito.value}>
                  {ambito.label}
                </option>
              ))}
            </Select>
            {fieldErrors.ambito && (
              <p className="text-red-500 text-xs mt-1">{fieldErrors.ambito}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Materia <span className="text-red-500">*</span>
            </label>
            <Select
              value={formData.materia}
              onChange={(e) => handleChange("materia", e.target.value)}
              className={fieldErrors.materia ? "border-red-500" : ""}
              required
              disabled={!formData.ambito}
            >
              <option value="">
                {formData.ambito
                  ? "Seleccione una materia"
                  : "Primero seleccione un ámbito"}
              </option>
              {materiasDisponibles.map((materia) => (
                <option key={materia.value} value={materia.value}>
                  {materia.label}
                </option>
              ))}
            </Select>
            {fieldErrors.materia && (
              <p className="text-red-500 text-xs mt-1">{fieldErrors.materia}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Especie / Producto <span className="text-red-500">*</span>
            </label>
            <Input
              value={formData.especieProducto}
              onChange={(e) => handleChange("especieProducto", e.target.value)}
              placeholder="Ingrese la especie o producto"
              className={fieldErrors.especieProducto ? "border-red-500" : ""}
              required
            />
            {fieldErrors.especieProducto && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.especieProducto}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Nombre Común <span className="text-red-500">*</span>
            </label>
            <Input
              value={formData.nombreComun}
              onChange={(e) => handleChange("nombreComun", e.target.value)}
              placeholder="Ingrese el nombre común"
              className={fieldErrors.nombreComun ? "border-red-500" : ""}
              required
            />
            {fieldErrors.nombreComun && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.nombreComun}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Nombre Científico
            </label>
            <Input
              value={formData.nombreCientifico}
              onChange={(e) => handleChange("nombreCientifico", e.target.value)}
              placeholder="Ingrese el nombre científico (opcional)"
              className={fieldErrors.nombreCientifico ? "border-red-500" : ""}
            />
            {fieldErrors.nombreCientifico && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.nombreCientifico}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Atributo <span className="text-red-500">*</span>
            </label>
            <Select
              value={formData.atributo}
              onChange={(e) => handleChange("atributo", e.target.value)}
              className={fieldErrors.atributo ? "border-red-500" : ""}
              required
            >
              <option value="">Seleccione un atributo</option>
              {ATRIBUTOS.map((atributo) => (
                <option key={atributo.value} value={atributo.value}>
                  {atributo.label}
                </option>
              ))}
            </Select>
            {fieldErrors.atributo && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.atributo}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Unidad de Medida <span className="text-red-500">*</span>
            </label>
            <Select
              value={formData.unidadMedida}
              onChange={(e) => handleChange("unidadMedida", e.target.value)}
              className={fieldErrors.unidadMedida ? "border-red-500" : ""}
              required
            >
              <option value="">Seleccione una unidad</option>
              {UNIDADES_MEDIDA.map((unidad) => (
                <option key={unidad.value} value={unidad.value}>
                  {unidad.label}
                </option>
              ))}
            </Select>
            {fieldErrors.unidadMedida && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.unidadMedida}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Cantidad <span className="text-red-500">*</span>
            </label>
            <Input
              type="number"
              value={formData.cantidad}
              onChange={(e) => handleChange("cantidad", e.target.value)}
              placeholder="Ingrese la cantidad"
              className={fieldErrors.cantidad ? "border-red-500" : ""}
              required
              min="0"
              step="0.01"
            />
            {fieldErrors.cantidad && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.cantidad}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Destino / Observaciones
          </label>
          <textarea
            value={formData.destinoObservaciones}
            onChange={(e) =>
              handleChange("destinoObservaciones", e.target.value)
            }
            placeholder="Ingrese el destino u observaciones (máximo 1500 caracteres)"
            maxLength={1500}
            rows={4}
            className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring resize-none"
          />
          <div className="flex justify-between items-center mt-1">
            {fieldErrors.destinoObservaciones && (
              <p className="text-sm text-destructive">
                {fieldErrors.destinoObservaciones}
              </p>
            )}
            <p className="text-xs text-muted-foreground ml-auto">
              {formData.destinoObservaciones.length} / 1500 caracteres
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={handleClose}>
            Cancelar
          </Button>
          <Button variant="secondary" onClick={handleReset}>
            Limpiar
          </Button>
          {isUpdating ? (
            <Button onClick={handleUpdate}>Actualizar Retención</Button>
          ) : (
            <Button onClick={handleSubmit}>Guardar Retención</Button>
          )}
        </div>
      </div>
    </Dialog>
  );
}
