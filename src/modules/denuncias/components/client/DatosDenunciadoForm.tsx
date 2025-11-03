"use client";

import React, { useState, useEffect } from "react";
import { Input } from "@/global/components/ui/Input";
import { Select } from "@/global/components/ui/Select";
import { Alert, AlertDescription } from "@/global/components/ui/Alert";
import { TipoIdentificacion } from "@/global/interfaces/tipo_identificacion";
import { TipoPersona } from "@/global/interfaces/tipo_persona";
import { Nacionalidad } from "@/global/interfaces/nacionalidad";
import { DenunciadoFormData } from "@/global/interfaces/denunciado_form_data";
import { getCatalogosFormularioDenunciado } from "../../actions/catalogos";
import { Button } from "@/global/components/ui";
import { Search } from "lucide-react";
import { DenunciasDenunciadoDialog } from "./DenunciasDenunciadoDialog";

export function DatosDenunciadoForm() {
  const [formData, setFormData] = useState<DenunciadoFormData>({
    tipoIdentificacionId: "",
    identificacion: "",
    tipoPersonaId: "",
    nombre: "",
    primerApellido: "",
    segundoApellido: "",
    domicilio: "",
    telefono: "",
    region: "",
    comuna: "",
    correo: "",
    nacionalidadId: "",
    representanteLegal: "",
    rutRepresentanteLegal: "",
    activo: true,
  });

  const [tiposIdentificacion, setTiposIdentificacion] = useState<
    TipoIdentificacion[]
  >([]);
  const [tiposPersona, setTiposPersona] = useState<TipoPersona[]>([]);
  const [nacionalidades, setNacionalidades] = useState<Nacionalidad[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isDenunciasDenunciadoOpen, setIsDenunciasDenunciadoOpen] =
    useState(false);

  useEffect(() => {
    fetchCatalogos();
  }, []);

  const fetchCatalogos = async () => {
    try {
      setLoading(true);
      const catalogos = await getCatalogosFormularioDenunciado();
      setTiposIdentificacion(catalogos.tiposIdentificacion);
      setTiposPersona(catalogos.tiposPersona);
      setNacionalidades(catalogos.nacionalidades);
    } catch (err) {
      console.error("Error al cargar los catálogos:", err);
      setError("Error al cargar los datos del formulario");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof DenunciadoFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleDenunciasDenunciadoSuccess = () => {
    // Lógica para manejar el éxito en la búsqueda de denuncias del denunciado
  };

  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-xl font-semibold">2.- Datos del Denunciado</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Completa la información del denunciado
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
              Tipo de Identificación <span className="text-red-500">*</span>
            </label>
            <Select
              value={formData.tipoIdentificacionId}
              onChange={(e) =>
                handleChange("tipoIdentificacionId", e.target.value)
              }
              className={
                fieldErrors.tipoIdentificacionId ? "border-red-500" : ""
              }
              required
            >
              <option value="">Seleccionar tipo de identificación</option>
              {tiposIdentificacion.map((tipo) => (
                <option key={tipo.id} value={tipo.id.toString()}>
                  {tipo.nombre}
                </option>
              ))}
            </Select>
            {fieldErrors.tipoIdentificacionId && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.tipoIdentificacionId}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Identificación <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              <Input
                type="text"
                value={formData.identificacion}
                onChange={(e) => handleChange("identificacion", e.target.value)}
                placeholder="Ingrese la identificación"
                className={fieldErrors.identificacion ? "border-red-500" : ""}
                required
              />
              <Button
                className="bg-transparent hover:bg-blue-700 border border-blue-500 hover:border-transparent rounded hover:text-white"
                onClick={() => setIsDenunciasDenunciadoOpen(true)}
              >
                <Search className="h-6 w-6 text-blue-600 hover:text-white" />
              </Button>
            </div>
            {fieldErrors.identificacion && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.identificacion}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Tipo de Persona <span className="text-red-500">*</span>
            </label>
            <Select
              value={formData.tipoPersonaId}
              onChange={(e) => handleChange("tipoPersonaId", e.target.value)}
              className={fieldErrors.tipoPersonaId ? "border-red-500" : ""}
              required
            >
              <option value="">Seleccionar tipo de persona</option>
              {tiposPersona.map((tipo) => (
                <option key={tipo.id} value={tipo.id.toString()}>
                  {tipo.nombre}
                </option>
              ))}
            </Select>
            {fieldErrors.tipoPersonaId && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.tipoPersonaId}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Nombre <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              value={formData.nombre}
              onChange={(e) => handleChange("nombre", e.target.value)}
              placeholder="Ingrese el nombre"
              className={fieldErrors.nombre ? "border-red-500" : ""}
              required
            />
            {fieldErrors.nombre && (
              <p className="text-red-500 text-xs mt-1">{fieldErrors.nombre}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Primer Apellido
            </label>
            <Input
              type="text"
              value={formData.primerApellido}
              onChange={(e) => handleChange("primerApellido", e.target.value)}
              placeholder="Ingrese el primer apellido"
              className={fieldErrors.primerApellido ? "border-red-500" : ""}
            />
            {fieldErrors.primerApellido && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.primerApellido}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Segundo Apellido
            </label>
            <Input
              type="text"
              value={formData.segundoApellido}
              onChange={(e) => handleChange("segundoApellido", e.target.value)}
              placeholder="Ingrese el segundo apellido"
              className={fieldErrors.segundoApellido ? "border-red-500" : ""}
            />
            {fieldErrors.segundoApellido && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.segundoApellido}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Nacionalidad
            </label>
            <Select
              value={formData.nacionalidadId}
              onChange={(e) => handleChange("nacionalidadId", e.target.value)}
              className={fieldErrors.nacionalidadId ? "border-red-500" : ""}
            >
              <option value="">Seleccionar nacionalidad</option>
              {nacionalidades.map((nacionalidad) => (
                <option
                  key={nacionalidad.id}
                  value={nacionalidad.id.toString()}
                >
                  {nacionalidad.nombre}
                </option>
              ))}
            </Select>
            {fieldErrors.nacionalidadId && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.nacionalidadId}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Correo Electrónico
            </label>
            <Input
              type="email"
              value={formData.correo}
              onChange={(e) => handleChange("correo", e.target.value)}
              placeholder="Ej: correo@ejemplo.com"
              className={fieldErrors.correo ? "border-red-500" : ""}
            />
            {fieldErrors.correo && (
              <p className="text-red-500 text-xs mt-1">{fieldErrors.correo}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Teléfono</label>
            <Input
              type="tel"
              value={formData.telefono}
              onChange={(e) => handleChange("telefono", e.target.value)}
              placeholder="Ej: +56912345678"
              className={fieldErrors.telefono ? "border-red-500" : ""}
            />
            {fieldErrors.telefono && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.telefono}
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Domicilio</label>
            <Input
              type="text"
              value={formData.domicilio}
              onChange={(e) => handleChange("domicilio", e.target.value)}
              placeholder="Ingrese el domicilio"
              className={fieldErrors.domicilio ? "border-red-500" : ""}
            />
            {fieldErrors.domicilio && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.domicilio}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Región</label>
            <Input
              type="text"
              value={formData.region}
              onChange={(e) => handleChange("region", e.target.value)}
              placeholder="Ingrese la región"
              className={fieldErrors.region ? "border-red-500" : ""}
            />
            {fieldErrors.region && (
              <p className="text-red-500 text-xs mt-1">{fieldErrors.region}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Comuna</label>
            <Input
              type="text"
              value={formData.comuna}
              onChange={(e) => handleChange("comuna", e.target.value)}
              placeholder="Ingrese la comuna"
              className={fieldErrors.comuna ? "border-red-500" : ""}
            />
            {fieldErrors.comuna && (
              <p className="text-red-500 text-xs mt-1">{fieldErrors.comuna}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Representante Legal
            </label>
            <Input
              type="text"
              value={formData.representanteLegal}
              onChange={(e) =>
                handleChange("representanteLegal", e.target.value)
              }
              placeholder="Ingrese el nombre del representante legal"
              className={fieldErrors.representanteLegal ? "border-red-500" : ""}
            />
            {fieldErrors.representanteLegal && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.representanteLegal}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              RUT Representante Legal
            </label>
            <Input
              type="text"
              value={formData.rutRepresentanteLegal}
              onChange={(e) =>
                handleChange("rutRepresentanteLegal", e.target.value)
              }
              placeholder="Ej: 12.345.678-9"
              className={
                fieldErrors.rutRepresentanteLegal ? "border-red-500" : ""
              }
            />
            {fieldErrors.rutRepresentanteLegal && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.rutRepresentanteLegal}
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
      {/* Denuncias denunciado dialog */}
      <DenunciasDenunciadoDialog
        open={isDenunciasDenunciadoOpen}
        onClose={() => setIsDenunciasDenunciadoOpen(false)}
        onSuccess={handleDenunciasDenunciadoSuccess}
      />
    </div>
  );
}
