"use client";

import React, { useState, useEffect } from "react";
import { Input } from "@/global/components/ui/Input";
import { Select } from "@/global/components/ui/Select";
import { Alert, AlertDescription } from "@/global/components/ui/Alert";
import { TipoDenuncia } from "@/global/interfaces/tipo_denuncia";
import { DenunciaFormData } from "@/global/interfaces/denuncia_form_data";
import { getTiposDenunciaActivos } from "../../actions/tipos_denuncia";

export function DatosDenunciaForm() {
  const [formData, setFormData] = useState<DenunciaFormData>({
    numeroExpediente: "",
    tipoDenunciaId: "",
    numeroAdc: "",
    numeroFiscalizacion: "",
    nombreInspector: "",
    oficina: "",
    fechaDenuncia: "",
    coordenadasLugarControlado: "",
    fechaAudiencia: "",
    activo: true,
  });

  const [tiposDenuncia, setTiposDenuncia] = useState<TipoDenuncia[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchTiposDenuncia();
  }, []);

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
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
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
              type="number"
              value={formData.numeroExpediente}
              onChange={(e) => handleChange("numeroExpediente", e.target.value)}
              placeholder="Ingrese el número de expediente"
              className={fieldErrors.numeroExpediente ? "border-red-500" : ""}
              required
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
              type="datetime-local"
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
              type="datetime-local"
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
    </div>
  );
}
