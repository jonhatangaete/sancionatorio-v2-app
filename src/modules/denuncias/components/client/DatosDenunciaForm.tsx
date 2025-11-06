"use client";

import React, { useState, useEffect } from "react";
import { Input } from "@/global/components/ui/Input";
import { Select } from "@/global/components/ui/Select";
import { Alert, AlertDescription } from "@/global/components/ui/Alert";
import { Button } from "@/global/components/ui/Button";
import { TipoDenuncia } from "@/global/interfaces/tipo_denuncia";
import { DenunciaFormData } from "@/global/interfaces/denuncia_form_data";
import { getTiposDenunciaActivos } from "../../actions/tipos_denuncia";
import {
  generateNumeroExpediente,
  saveDenuncia,
} from "../../actions/proceso_infraccional";
import { useProcesoInfraccional } from "@/global/context/ProcesoInfraccionalContext";
import { Check, Loader2, Save } from "lucide-react";

interface DatosDenunciaFormProps {
  formData: DenunciaFormData;
  onChange: (field: keyof DenunciaFormData, value: any) => void;
}

export function DatosDenunciaForm({
  formData,
  onChange,
}: DatosDenunciaFormProps) {
  const [tiposDenuncia, setTiposDenuncia] = useState<TipoDenuncia[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);

  const {
    procesoId,
    denunciaId,
    denunciaStatus,
    setProcesoId,
    setDenunciaId,
    setDenunciaStatus,
    setDenunciaData,
    setNumeroExpediente,
    persistProcesoToSession,
  } = useProcesoInfraccional();

  useEffect(() => {
    fetchTiposDenuncia();
    fetchNumeroExpediente();
  }, []);
  const fetchNumeroExpediente = async () => {
    try {
      setLoading(true);
      const regionCodigo = 12; // Aquí debes obtener la región correcta según se defina proximamente, si es por el usuario o por otro medio
      const response = await generateNumeroExpediente(regionCodigo);
      if (!response.success) {
        throw new Error("Error al obtener el número de expediente");
      }
      const data = await response.data;
      setNumeroExpediente(data?.rol ?? null);
    } catch (err) {
      console.error("Error al obtener número de expediente:", err);
      setError("Error al obtener el número de expediente");
    }
  };
  const fetchTiposDenuncia = async () => {
    try {
      setLoading(true);
      const result = await getTiposDenunciaActivos();
      setTiposDenuncia(result.data);
    } catch (err) {
      console.error("Error al cargar tipos de denuncia:", err);
      setError("Error al cargar los tipos de denuncia");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof DenunciaFormData, value: any) => {
    onChange(field, value);
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (denunciaStatus === "saved") {
      setDenunciaStatus("idle");
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.numeroExpediente) {
      errors.numeroExpediente = "El número de expediente es obligatorio";
    }

    if (!formData.tipoDenunciaId || formData.tipoDenunciaId === "") {
      errors.tipoDenunciaId = "El tipo de denuncia es obligatorio";
    }

    if (!formData.fechaDenuncia || formData.fechaDenuncia === "") {
      errors.fechaDenuncia = "La fecha de denuncia es obligatoria";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveDenuncia = async () => {
    setSaveError(null);

    if (!validateForm()) {
      setSaveError("Por favor, complete todos los campos obligatorios");
      return;
    }

    setDenunciaStatus("saving");

    try {
      const result = await saveDenuncia(formData, procesoId);

      if (!result.success) {
        throw new Error(result.error || "Error al guardar la denuncia");
      }

      if (result.data) {
        if (!procesoId && result.data.procesoInfraccionalId) {
          setProcesoId(result.data.procesoInfraccionalId);
        }

        setDenunciaId(result.data.id);
        setDenunciaData(formData);
        setDenunciaStatus("saved");
        persistProcesoToSession();
      }
    } catch (err) {
      console.error("Error al guardar denuncia:", err);
      setSaveError(
        err instanceof Error ? err.message : "Error desconocido al guardar",
      );
      setDenunciaStatus("error");
    }
  };

  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-xl font-semibold">1.- Datos de la Denuncia</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Completa la información general de la denuncia
        </p>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Número de Expediente <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              value={formData.numeroExpediente?.toString() ?? ""}
              onChange={(e) => {
                const numValue = e.target.value ? parseInt(e.target.value) : null;
                handleChange("numeroExpediente", numValue);
              }}
              placeholder="Ingrese el número de expediente"
              className={fieldErrors.numeroExpediente ? "border-red-500" : ""}
              required
              readOnly={true}
            />
            {fieldErrors.numeroExpediente && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.numeroExpediente}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Tipo de Denuncia <span className="text-red-500">*</span>
            </label>
            <Select
              value={formData.tipoDenunciaId}
              onChange={(e) => handleChange("tipoDenunciaId", e.target.value)}
              className={fieldErrors.tipoDenunciaId ? "border-red-500" : ""}
              required
            >
              <option value="">Seleccionar tipo de denuncia</option>
              {tiposDenuncia.map((tipo) => (
                <option key={tipo.id} value={tipo.id.toString()}>
                  {tipo.nombre}
                </option>
              ))}
            </Select>
            {fieldErrors.tipoDenunciaId && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.tipoDenunciaId}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Fecha de Denuncia <span className="text-red-500">*</span>
            </label>
            <Input
              type="date"
              value={formData.fechaDenuncia}
              onChange={(e) => handleChange("fechaDenuncia", e.target.value)}
              className={fieldErrors.fechaDenuncia ? "border-red-500" : ""}
              required
            />
            {fieldErrors.fechaDenuncia && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.fechaDenuncia}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Fecha de Audiencia
            </label>
            <Input
              type="date"
              value={formData.fechaAudiencia}
              onChange={(e) => handleChange("fechaAudiencia", e.target.value)}
              className={fieldErrors.fechaAudiencia ? "border-red-500" : ""}
            />
            {fieldErrors.fechaAudiencia && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.fechaAudiencia}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Número ADC</label>
            <Input
              type="text"
              value={formData.numeroAdc}
              onChange={(e) => handleChange("numeroAdc", e.target.value)}
              placeholder="Ingrese el número ADC"
              className={fieldErrors.numeroAdc ? "border-red-500" : ""}
            />
            {fieldErrors.numeroAdc && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.numeroAdc}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Número de Fiscalización
            </label>
            <Input
              type="text"
              value={formData.numeroFiscalizacion}
              onChange={(e) =>
                handleChange("numeroFiscalizacion", e.target.value)
              }
              placeholder="Ingrese el número de fiscalización"
              className={
                fieldErrors.numeroFiscalizacion ? "border-red-500" : ""
              }
            />
            {fieldErrors.numeroFiscalizacion && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.numeroFiscalizacion}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Nombre del Inspector
            </label>
            <Input
              type="text"
              value={formData.nombreInspector}
              onChange={(e) => handleChange("nombreInspector", e.target.value)}
              placeholder="Ingrese el nombre del inspector"
              className={fieldErrors.nombreInspector ? "border-red-500" : ""}
            />
            {fieldErrors.nombreInspector && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.nombreInspector}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Oficina</label>
            <Input
              type="text"
              value={formData.oficina}
              onChange={(e) => handleChange("oficina", e.target.value)}
              placeholder="Ingrese la oficina"
              className={fieldErrors.oficina ? "border-red-500" : ""}
            />
            {fieldErrors.oficina && (
              <p className="text-red-500 text-xs mt-1">{fieldErrors.oficina}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">
              Coordenadas del Lugar Controlado
            </label>
            <Input
              type="text"
              value={formData.coordenadasLugarControlado}
              onChange={(e) =>
                handleChange("coordenadasLugarControlado", e.target.value)
              }
              placeholder="Ej: -33.4489, -70.6693"
              className={
                fieldErrors.coordenadasLugarControlado ? "border-red-500" : ""
              }
            />
            {fieldErrors.coordenadasLugarControlado && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.coordenadasLugarControlado}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Estado</label>
            <select
              value={formData.activo.toString()}
              onChange={(e) =>
                handleChange("activo", e.target.value === "true")
              }
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="true">Activo</option>
              <option value="false">Inactivo</option>
            </select>
          </div>
        </div>
      )}

      {saveError && (
        <Alert variant="destructive" className="mt-4">
          <AlertDescription>{saveError}</AlertDescription>
        </Alert>
      )}

      {denunciaStatus === "saved" && denunciaId && (
        <Alert className="mt-4 bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800">
          <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
          <AlertDescription className="text-green-800 dark:text-green-200">
            Denuncia guardada exitosamente (ID: {denunciaId})
            {procesoId && ` - Proceso: ${procesoId}`}
          </AlertDescription>
        </Alert>
      )}

      <div className="mt-6 flex justify-end gap-4">
        <Button
          onClick={handleSaveDenuncia}
          disabled={denunciaStatus === "saving" || loading}
          className="min-w-[200px]"
        >
          {denunciaStatus === "saving" ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Guardando...
            </>
          ) : denunciaStatus === "saved" ? (
            <>
              <Check className="mr-2 h-4 w-4" />
              Guardado
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Guardar Denuncia
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
