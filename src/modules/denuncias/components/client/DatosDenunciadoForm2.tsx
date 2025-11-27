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
import { Search, Loader2, Check, Save } from "lucide-react";
import { DenunciasDenunciadoDialog } from "./DenunciasDenunciadoDialog";
import {
  saveDenunciado,
  searchDenunciasDenunciadoByIdentificacion,
} from "../../actions/proceso_infraccional";
import { useProcesoInfraccional } from "@/global/context/ProcesoInfraccionalContext";
import { denunciadoFormStore } from "@/stores/denunciado/denunciadoFormStore";
import { ObserverSelect } from "@/global/components/ui/ObserverSelect";
import { ObserverInput } from "@/global/components/ui/ObserverInput";
import {
  Comuna,
  getComunasByRegion,
  Region,
} from "@/modules/admin/actions/regiones";
import {
  AMBITOS,
  MATERIAS,
  SUBMATERIAS,
} from "@/global/interfaces/ambito_materia";

interface DatosDenunciadoFormProps {
  formData: DenunciadoFormData;
  onChange: (field: keyof DenunciadoFormData, value: any) => void;
}

interface IDenunciasDenunciado {
  numeroExpediente: number;
  numeroAdc: string;
  fechaDenuncia: string;
  tipoProceso: string;
  tipoSentencia: string;
  valorMulta: number;
  valorPagado: number;
}

export function DatosDenunciadoForm() {
  const [tiposIdentificacion, setTiposIdentificacion] = useState<
    TipoIdentificacion[]
  >([]);
  const [tiposPersona, setTiposPersona] = useState<TipoPersona[]>([]);
  const [nacionalidades, setNacionalidades] = useState<Nacionalidad[]>([]);
  const [regiones, setRegiones] = useState<Region[]>([]);
  const [comunas, setComunas] = useState<Comuna[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [isDenunciasDenunciadoOpen, setIsDenunciasDenunciadoOpen] =
    useState(false);
  const [denunciasDenunciado, setDenunciasDenunciado] = useState<any[]>([]);
  const [isIdentificacionExtranjera, setIsIdentificacionExtranjera] =
    useState(false);
  const [isPersonaJuridica, setIsPersonaJuridica] = useState(false);
  const [materiasDisponibles, setMateriasDisponibles] = useState<any[]>([]);
  const [submateriasDisponibles, setSubmateriasDisponibles] = useState<any[]>(
    [],
  );

  const {
    procesoId,
    denunciadoId,
    denunciadoStatus,
    numeroExpediente,
    setProcesoId,
    setDenunciadoId,
    setDenunciadoStatus,
    setDenunciadoData,
    persistProcesoToSession,
  } = useProcesoInfraccional();

  useEffect(() => {
    fetchCatalogos();
  }, []);

  useEffect(() => {
    // Solo inicializar si no hay datos previos en el store
    const denunciadoValues = denunciadoFormStore.getValues();
    const hasData = Object.keys(denunciadoValues).length > 0 && 
                    Object.values(denunciadoValues).some(value => 
                      value !== "" && value !== null && value !== undefined
                    );

    if (!hasData) {
      denunciadoFormStore.initialize({
        tipoIdentificacionId: "",
        identificacion: "",
        tipoPersonaId: "",
        nombre: "",
        primerApellido: "",
        segundoApellido: "",
        domicilio: "",
        telefono: "",
        nacionalidadId: "",
        correo: "",
        region: "",
        comuna: "",
        representanteLegal: "",
        rutRepresentanteLegal: "",
        tipoIdentificacionExtranjeraId: "",
        ambito: "",
        materia: "",
        submateria: "",
      });
    }
  }, []);

  const fetchCatalogos = async () => {
    try {
      setLoading(true);
      const catalogos = await getCatalogosFormularioDenunciado();
      setTiposIdentificacion(catalogos.tiposIdentificacion);
      setTiposPersona(catalogos.tiposPersona);
      setNacionalidades(catalogos.nacionalidades);
      setRegiones(catalogos.regiones);
    } catch (err) {
      console.error("Error al cargar los catálogos:", err);
      setError("Error al cargar los datos del formulario");
    } finally {
      setLoading(false);
    }
  };

  const fetchComunas = async () => {
    try {
      const response = await getComunasByRegion({
        codigoRegion: denunciadoFormStore.getValue("region"),
        includeComunas: true,
      });

      if (response && response.comunas) {
        setComunas(response.comunas);
      }
    } catch (error) {
      console.error("Error al cargar comunas:", error);
    }
  };

  const handleChangeRegion = () => {
    setComunas([]);
    const region = denunciadoFormStore.getValue("region");
    if (region && region !== "") fetchComunas();
  };

  const handleChange = (field: keyof DenunciadoFormData, value: any) => {
    onChange(field, value);
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (denunciadoStatus === "saved") {
      setDenunciadoStatus("idle");
    }
  };

  // const validateForm = (): boolean => {
  //   const errors: Record<string, string> = {};

  //   if (
  //     !formData.tipoIdentificacionId ||
  //     formData.tipoIdentificacionId === ""
  //   ) {
  //     errors.tipoIdentificacionId = "El tipo de identificación es obligatorio";
  //   }

  //   if (!formData.identificacion || formData.identificacion.trim() === "") {
  //     errors.identificacion = "La identificación es obligatoria";
  //   }

  //   if (!formData.tipoPersonaId || formData.tipoPersonaId === "") {
  //     errors.tipoPersonaId = "El tipo de persona es obligatorio";
  //   }

  //   if (!formData.nombre || formData.nombre.trim() === "") {
  //     errors.nombre = "El nombre es obligatorio";
  //   }

  //   setFieldErrors(errors);
  //   return Object.keys(errors).length === 0;
  // };

  const handleErrorValidationBackend = (response: any) => {
    const errorsBackend: Record<string, string> = {};
    if (response.success) {
      const { errors } = response;
      return errors.map((error: any) => {
        const campo = error.field.split(".")[1];
        errorsBackend[campo] = error.message;
      });
    }
    setFieldErrors(errorsBackend);
    return Object.keys(errorsBackend).length === 0;
  };

  const handleChangeTipoIdentificacion = (value: string) => {
    const identificacionOtro = "2";
    denunciadoFormStore.getValue("tipoIdentificacionId") === identificacionOtro
      ? setIsIdentificacionExtranjera(true)
      : setIsIdentificacionExtranjera(false);
  };

  const handleChangeTipoPersona = (value: string) => {
    const idTipoPersonaJuridica = "2";
    denunciadoFormStore.getValue("tipoPersonaId") === idTipoPersonaJuridica
      ? setIsPersonaJuridica(true)
      : setIsPersonaJuridica(false);
  };

  const handleSaveDenunciado = async () => {
    setSaveError(null);
    console.log(denunciadoFormStore.getValues());

    const errors = denunciadoFormStore.validateAll();
    const tieneErrores = Object.values(errors).some((error) => error);
    
    if (tieneErrores) {
      setSaveError("Por favor, complete todos los campos obligatorios");
      return;
    }

    setDenunciadoStatus("saving");

    try {
      const result = await saveDenunciado(
        denunciadoFormStore.getValues(),
        procesoId,
        numeroExpediente,
        denunciadoId,
      );

      if (!result.success) {
        handleErrorValidationBackend(result);
        throw new Error(result.error || "Error al guardar el denunciado");
      }

      if (result.data) {
        if (!procesoId && result.data.procesoInfraccionalId) {
          setProcesoId(result.data.procesoInfraccionalId);
        }

        setDenunciadoId(result.data.id);
        // setDenunciadoData(formData);
        setDenunciadoStatus("saved");
        persistProcesoToSession();
      }
    } catch (err) {
      console.error("Error al guardar denunciado:", err);
      setSaveError(
        err instanceof Error ? err.message : "Error desconocido al guardar",
      );
      setDenunciadoStatus("error");
    }
  };

  const handleSearchDenunciado = async () => {
    // TODO: Implementar servicio de búsqueda de denunciado
    // Este servicio debe:
    // 1. Validar que haya una identificación ingresada
    // 2. Llamar al endpoint de búsqueda del backend (cuando esté disponible)
    // 3. Si encuentra resultados, prellenar el formulario con los datos
    // 4. Si no encuentra, mostrar un mensaje o abrir el diálogo de búsqueda avanzada

    if (
      !denunciadoFormStore.getValue("identificacion") ||
      denunciadoFormStore.getValue("identificacion").trim() === ""
    ) {
      setSaveError(
        "Debe ingresar una identificación para realizar la búsqueda",
      );
      return;
    }

    setSearchLoading(true);
    setSaveError(null);

    try {
      // TODO: Reemplazar con la llamada real al servicio
      // Ejemplo:
      const result = await searchDenunciasDenunciadoByIdentificacion(
        // formData.identificacion,
        denunciadoFormStore.getValue("identificacion"),
      );
      if (result.success && result.data) {
        // Prellenar formulario con los datos encontrados
        // onChange("nombre", result.data.nombre);
        // onChange("primerApellido", result.data.primerApellido);
        // ... otros campos
        setIsDenunciasDenunciadoOpen(true);
        setDenunciasDenunciado(result.data);
      }

      // Temporalmente abre el diálogo hasta que se implemente el servicio
      setIsDenunciasDenunciadoOpen(true);
    } catch (err) {
      console.error("Error al buscar denunciado:", err);
      setSaveError(
        err instanceof Error ? err.message : "Error al buscar denunciado",
      );
    } finally {
      setSearchLoading(false);
    }
  };

  const handleDenunciasDenunciadoSuccess = ():
    | IDenunciasDenunciado[]
    | string => {
    // Lógica para manejar el éxito en la búsqueda de denuncias del denunciado

    if (!denunciasDenunciado.length) {
      return "No se encontraron denuncias para esta identificación";
    }
    const denunciasTransformadas = denunciasDenunciado.map((denuncia) => {
      const rand = Math.floor(Math.random() * 1000000);
      const tipoProceso = ["Infraccional", "Abreviado"];
      const tipoProcesoInt = Math.floor(Math.random() * 2); // ELIMINAR UNA VEZ QUE SE TENGA EL TIPO DE PROCESO
      const tipoSentencia = ["Condena", "Absolución", "Suspensión"];
      const tipoSentenciaInt = Math.floor(Math.random() * 3); // ELIMINAR UNA VEZ QUE SE TENGA EL TIPO DE SENTENCIA
      const valorMulta = Math.floor(Math.random() * 1000000); // ELIMINAR UNA VEZ QUE SE TENGA EL VALOR DE LA MULTA
      const valorPagado = Math.floor(Math.random() * valorMulta); // ELIMINAR UNA VEZ QUE SE TENGA EL VALOR PAGADO
      const denunciaTemp: IDenunciasDenunciado = {
        numeroExpediente: denuncia.numeroExpediente,
        numeroAdc: denuncia.numeroAdc ? denuncia.numeroAdc : `ADC-${rand}`,
        fechaDenuncia: denuncia.fechaDenuncia,
        tipoProceso: denuncia.tipoProceso
          ? denuncia.tipoProceso
          : tipoProceso[tipoProcesoInt],
        tipoSentencia: denuncia.tipoSentencia
          ? denuncia.tipoSentencia
          : tipoSentencia[tipoSentenciaInt],
        valorMulta: denuncia.valorMulta ? denuncia.valorMulta : valorMulta,
        valorPagado: denuncia.valorPagado ? denuncia.valorPagado : valorPagado,
      };
      return denunciaTemp;
    });
    setDenunciasDenunciado(denunciasTransformadas);
    return denunciasTransformadas;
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
            <ObserverSelect
              store={denunciadoFormStore}
              field="tipoIdentificacionId"
              label="Tipo de identificación"
              placeholder="Seleccione tipo de identificación"
              className={
                denunciadoFormStore.getError("tipoIdentificacionId")
                  ? "border-red-500"
                  : ""
              }
              onValueChange={handleChangeTipoIdentificacion}
            >
              <option value="">Seleccionar tipo de identificación</option>
              {tiposIdentificacion
                .filter((tipo) => tipo.tipoPadre !== "Otro")
                .map((tipo) => (
                  <option key={tipo.id} value={tipo.id.toString()}>
                    {tipo.nombre}
                  </option>
                ))}
            </ObserverSelect>
          </div>

          {isIdentificacionExtranjera && (
            <div>
              <label className="block text-sm font-medium mb-2">
                Identificación extranjera{" "}
                <span className="text-red-500">*</span>
              </label>

              <ObserverSelect
                store={denunciadoFormStore}
                field="tipoIdentificacionExtranjeraId"
                label="Tipo de identificación extranjera"
                placeholder="Seleccione tipo de identificación"
                className={
                  denunciadoFormStore.getError("tipoIdentificacionExtranjeraId")
                    ? "border-red-500"
                    : ""
                }
              >
                <option value="">Seleccionar tipo de identificación</option>

                {tiposIdentificacion
                  .filter((tipo) => tipo.tipoPadre === "Otro")
                  .map((tipo) => (
                    <option key={tipo.id} value={tipo.id.toString()}>
                      {tipo.nombre}
                    </option>
                  ))}
              </ObserverSelect>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">
              Identificación <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              <ObserverInput
                store={denunciadoFormStore}
                field="identificacion"
                label="Identificación"
                placeholder="Ingrese la identificación"
                className={
                  denunciadoFormStore.getError("identificacion")
                    ? "border-red-500"
                    : ""
                }
                required={true}
              />
              <Button
                type="button"
                className="bg-transparent hover:bg-blue-700 border border-blue-500 hover:border-transparent rounded hover:text-white"
                onClick={handleSearchDenunciado}
                disabled={
                  searchLoading ||
                  denunciadoFormStore.getValue("identificacion")
                }
              >
                {searchLoading ? (
                  <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                ) : (
                  <Search className="h-6 w-6 text-blue-600 hover:text-white" />
                )}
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
            <ObserverSelect
              store={denunciadoFormStore}
              field="tipoPersonaId"
              label="Tipo de persona"
              placeholder="Seleccione tipo de persona"
              className={
                denunciadoFormStore.getError("tipoPersonaId")
                  ? "border-red-500"
                  : ""
              }
              onValueChange={handleChangeTipoPersona}
            >
              <option value="">Seleccionar tipo de persona</option>
              {tiposPersona.map((tipo) => (
                <option key={tipo.id} value={tipo.id.toString()}>
                  {tipo.nombre}
                </option>
              ))}
            </ObserverSelect>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Nombre o Razón social <span className="text-red-500">*</span>
            </label>
            <ObserverInput
              store={denunciadoFormStore}
              field="nombre"
              label="Nombre"
              placeholder="Ingrese el nombre o razón social"
              className={
                denunciadoFormStore.getError("nombre") ? "border-red-500" : ""
              }
            />
            {fieldErrors.nombre && (
              <p className="text-red-500 text-xs mt-1">{fieldErrors.nombre}</p>
            )}
          </div>

          {!isPersonaJuridica && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Primer Apellido
                </label>
                <ObserverInput
                  type="text"
                  store={denunciadoFormStore}
                  field="primerApellido"
                  label="Primer apellido"
                  placeholder="Ingrese el primer apellido"
                  className={
                    denunciadoFormStore.getError("primerApellido")
                      ? "border-red-500"
                      : ""
                  }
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
                <ObserverInput
                  type="text"
                  store={denunciadoFormStore}
                  field="segundoApellido"
                  label="Segundo apellido"
                  placeholder="Ingrese el segundo apellido"
                  maxLength={50}
                  className={
                    denunciadoFormStore.getError("segundoApellido")
                      ? "border-red-500"
                      : ""
                  }
                />
                {fieldErrors.segundoApellido && (
                  <p className="text-red-500 text-xs mt-1">
                    {fieldErrors.segundoApellido}
                  </p>
                )}
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">
              Domicilio <span className="text-red-500">*</span>
            </label>
            <ObserverInput
              store={denunciadoFormStore}
              field="domicilio"
              label="Domicilio"
              maxLength={150}
              placeholder="Ingrese el domicilio"
              className={
                denunciadoFormStore.getError("domicilio")
                  ? "border-red-500"
                  : ""
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Teléfono</label>
            <ObserverInput
              type="tel"
              store={denunciadoFormStore}
              field="telefono"
              label="Teléfono"
              placeholder="Ej: 912345678"
              maxLength={9}
              className={
                denunciadoFormStore.getError("telefono") ? "border-red-500" : ""
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Nacionalidad <span className="text-red-500">*</span>
            </label>
            <ObserverSelect
              store={denunciadoFormStore}
              field="nacionalidadId"
              label="Nacionalidad"
              placeholder="Seleccione nacionalidad"
              className={
                denunciadoFormStore.getError("nacionalidadId")
                  ? "border-red-500"
                  : ""
              }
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
            </ObserverSelect>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Región <span className="text-red-500">*</span>
            </label>
            <ObserverSelect
              store={denunciadoFormStore}
              field="region"
              label="Región"
              placeholder="Seleccione región"
              className={
                denunciadoFormStore.getError("region") ? "border-red-500" : ""
              }
              onValueChange={handleChangeRegion}
            >
              <option value="">Seleccionar región</option>
              {regiones.map((region) => (
                <option
                  key={region.codigoRegion}
                  value={region.codigoRegion.toString()}
                >
                  {region.nombreRegion}
                </option>
              ))}
            </ObserverSelect>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Comuna <span className="text-red-500">*</span>
            </label>
            <ObserverSelect
              store={denunciadoFormStore}
              field="comuna"
              label="Comuna"
              placeholder="Seleccione comuna"
              className={
                denunciadoFormStore.getError("comuna") ? "border-red-500" : ""
              }
            >
              <option value="">Seleccionar comuna</option>
              {comunas.map((comuna) => (
                <option
                  key={comuna.codigoComuna}
                  value={comuna.codigoComuna.toString()}
                >
                  {comuna.nombreComuna}
                </option>
              ))}
            </ObserverSelect>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Correo Electrónico
            </label>

            <ObserverInput
              type="email"
              store={denunciadoFormStore}
              field="correo"
              label="Correo electrónico"
              placeholder="Ej: correo@ejemplo.com"
              className={
                denunciadoFormStore.getValue("correo") ? "border-red-500" : ""
              }
            />
          </div>

          {isPersonaJuridica &&
            denunciadoFormStore.getValue("tipoPersonaId") && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Representante Legal <span className="text-red-500">*</span>
                  </label>
                  <ObserverInput
                    type="text"
                    store={denunciadoFormStore}
                    field="representanteLegal"
                    label="Representante legal"
                    placeholder="Ingrese el nombre del representante legal"
                    className={
                      denunciadoFormStore.getError("representanteLegal")
                        ? "border-red-500"
                        : ""
                    }
                    required={true}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    RUT Representante Legal{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <ObserverInput
                    type="text"
                    store={denunciadoFormStore}
                    field="rutRepresentanteLegal"
                    label="RUT Representante legal"
                    placeholder="Ej: 12345678-9"
                    maxLength={10}
                    className={
                      denunciadoFormStore.getError("rutRepresentanteLegal")
                        ? "border-red-500"
                        : ""
                    }
                    required={true}
                  />
                </div>
              </>
            )}
        </div>
      )}

      <div className="mt-6 w-full">
        <div>
          <h2> 2.1- Submaterias relacionadas</h2>
          <div>
            <label className="block text-sm font-medium mb-2">
              Ambito <span className="text-red-500">*</span>
            </label>
            <ObserverSelect
              store={denunciadoFormStore}
              field="ambito"
              label="Ambito"
              placeholder="Seleccione ambito"
              className={
                denunciadoFormStore.getError("ambito") ? "border-red-500" : ""
              }
              onValueChange={(e) => {
                setMateriasDisponibles([]);
                const materiasFiltradas = MATERIAS.filter(
                  (m) => m.ambito === e,
                );
                setMateriasDisponibles(materiasFiltradas);
                if (e === "") {
                  setSubmateriasDisponibles([]);
                  setMateriasDisponibles([]);
                }
              }}
            >
              <option value="">Seleccionar ambito</option>
              {AMBITOS.map((ambito) => (
                <option key={ambito.value} value={ambito.value}>
                  {ambito.label}
                </option>
              ))}
            </ObserverSelect>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Materia <span className="text-red-500">*</span>
            </label>
            <ObserverSelect
              store={denunciadoFormStore}
              field="materia"
              label="Materia"
              placeholder="Seleccione materia"
              className={
                denunciadoFormStore.getError("materia") ? "border-red-500" : ""
              }
              onValueChange={(e) => {
                setSubmateriasDisponibles([]);
                const submateriasFiltradas = SUBMATERIAS.filter(
                  (m) => m.materia === e,
                );
                setSubmateriasDisponibles(submateriasFiltradas);
                if (e === "") {
                  setSubmateriasDisponibles([]);
                }
              }}
            >
              <option value="">Seleccionar materia</option>
              {materiasDisponibles.map(
                (materia) =>
                  materia.ambito === denunciadoFormStore.getValue("ambito") && (
                    <option key={materia.value} value={materia.value}>
                      {materia.label}
                    </option>
                  ),
              )}
            </ObserverSelect>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              Submateria <span className="text-red-500">*</span>
            </label>
            <ObserverSelect
              store={denunciadoFormStore}
              field="submateria"
              label="Submateria"
              placeholder="Seleccione submateria"
              className={
                denunciadoFormStore.getError("submateria")
                  ? "border-red-500"
                  : ""
              }
            >
              <option value="">Seleccionar submateria</option>
              {submateriasDisponibles.map(
                (submateria) =>
                  submateria.materia ===
                    denunciadoFormStore.getValue("materia") && (
                    <option key={submateria.value} value={submateria.value}>
                      {submateria.label}
                    </option>
                  ),
              )}
            </ObserverSelect>
          </div>
        </div>
      </div>

      {saveError && (
        <Alert variant="destructive" className="mt-4">
          <AlertDescription>{saveError}</AlertDescription>
        </Alert>
      )}

      {denunciadoStatus === "saved" && denunciadoId && (
        <Alert className="mt-4 bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800">
          <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
          <AlertDescription className="text-green-800 dark:text-green-200">
            Denunciado guardado exitosamente
          </AlertDescription>
        </Alert>
      )}

      <div className="mt-6 flex justify-end gap-4">
        <Button
          onClick={handleSaveDenunciado}
          disabled={denunciadoStatus === "saving" || loading}
          className="min-w-[200px]"
        >
          {denunciadoStatus === "saving" ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Guardando...
            </>
          ) : denunciadoStatus === "saved" ? (
            <>
              <Check className="mr-2 h-4 w-4" />
              Guardado
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Guardar Denunciado
            </>
          )}
        </Button>
      </div>

      <DenunciasDenunciadoDialog
        open={isDenunciasDenunciadoOpen}
        onClose={() => setIsDenunciasDenunciadoOpen(false)}
        onSuccess={handleDenunciasDenunciadoSuccess}
      />
    </div>
  );
}
