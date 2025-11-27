"use client";

import React, { useState, useEffect } from "react";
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
import {
  Check,
  Loader2,
  Save,
  Trash,
  Pen,
  Plus,
  Edit,
  Delete,
} from "lucide-react";
import DatePicker from "@/global/components/ui/DatePicker";
import MapComponent from "@/global/components/maps/Maps";
import ErrorMessage from "@/global/components/ui/ErrorMessage";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/global/components/ui";
import { getUserContext } from "@/global/context/UserContext";
import { denunciaFormStore } from "@/stores/denuncia/denunciaFormStore";
import { coordenadasFormStore } from "@/stores/coordenadas/coordenadasFormStore";
import { ObserverInput } from "@/global/components/ui/ObserverInput";
import { ObserverSelect } from "@/global/components/ui/ObserverSelect";

interface DatosDenunciaFormProps {
  formData: DenunciaFormData;
  onChange: (field: keyof DenunciaFormData, value: any) => void;
}

interface ICoordenadaPoligonoForm {
  id: number;
  longitud: string;
  latitud: string;
}

interface ICoordenadaPoligonoNumber {
  id: number;
  longitud: number;
  latitud: number;
}

export function DatosDenunciaForm() {
  const [tiposDenuncia, setTiposDenuncia] = useState<TipoDenuncia[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [coordenadasPoligonosList, setCoordenadasPoligonosList] = useState<
    ICoordenadaPoligonoNumber[]
  >([]);
  const [coordenadaPoligono, setCoordenadaPoligono] =
    useState<ICoordenadaPoligonoForm>({
      id: 0,
      longitud: "",
      latitud: "",
    });
  const [isUpdatingCoordenada, setIsUpdatingCoordenada] = useState(false);
  const [indexCoordenadaEditar, setIndexCoordenadaEditar] = useState<
    number | null
  >(null);

  const {
    procesoId,
    denunciaId,
    denunciaStatus,
    numeroExpediente,
    setProcesoId,
    setDenunciaId,
    setDenunciaStatus,
    setDenunciaData,
    persistProcesoToSession,
  } = useProcesoInfraccional();

  const { user } = getUserContext();
  const fechaActual = new Date();

  const limitesFechaDatePicker = {
    before: fechaActual,
    after: fechaActual,
  };

  useEffect(() => {
    fetchTiposDenuncia();
  }, []);

  // Sincronizar el número de expediente del contexto con el formulario
  useEffect(() => {
    if (
      numeroExpediente &&
      numeroExpediente !== denunciaFormStore.getValue("numeroExpediente")
    ) {
      // onChange("numeroExpediente", numeroExpediente);
    }
  }, [numeroExpediente]);

  useEffect(() => {
    // Solo inicializar si no hay datos previos en el store
    const denunciaValues = denunciaFormStore.getValues();
    const hasDataDenuncia =
      Object.keys(denunciaValues).length > 0 &&
      Object.values(denunciaValues).some(
        (value) =>
          value !== "" &&
          value !== null &&
          value !== undefined &&
          (Array.isArray(value) ? value.length > 0 : true),
      );

    if (!hasDataDenuncia) {
      denunciaFormStore.initialize({
        numeroExpediente: "",
        tipoDenunciaId: "",
        numeroAdc: "",
        numeroFiscalizacion: "",
        nombreInspector: "",
        oficina: "",
        fechaDenuncia: "",
        fechaAudiencia: "",
        coordenadasLugarControlado: "",
        coordenadasEstablecimiento: [],
      });
    }

    const coordenadasValues = coordenadasFormStore.getValues();
    const hasDataCoordenadas =
      Object.keys(coordenadasValues).length > 0 &&
      Object.values(coordenadasValues).some(
        (value) => value !== "" && value !== null && value !== undefined,
      );

    if (!hasDataCoordenadas) {
      coordenadasFormStore.initialize({
        longitud: "",
        latitud: "",
      });
    }
  }, []);

  const handleSubmitStore = () => {
    const errors = denunciaFormStore.validateAll();
    const tieneErrores = Object.values(errors).some((error) => error);
    console.log("DATA ENVIADA:", denunciaFormStore.getValues());
    if (tieneErrores) {
      alert("Hay errores en el formulario");
      return;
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

  const handleDateChange = (store: any, field: string, value: any) => {
    store.setValue(field, value);
    console.log(store.getValues());
  };

  const handleAddCoordenadaPoligono = () => {
    const errors = coordenadasFormStore.validateAll();
    const tieneErrores = Object.values(errors).some((error) => error);

    if (tieneErrores) {
      return;
    }

    const nuevaCoordenada = { ...coordenadasFormStore.getValues() };

    const listaActualCoordenadas =
      denunciaFormStore.getValue("coordenadasEstablecimiento") || [];

    const nuevaListaCoordenadas = [...listaActualCoordenadas, nuevaCoordenada];
    denunciaFormStore.setValue(
      "coordenadasEstablecimiento",
      nuevaListaCoordenadas,
    );

    resetCoordenada();
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // if (!formData.numeroExpediente) {
    //   errors.numeroExpediente = "El número de expediente es obligatorio";
    // }

    // if (!formData.tipoDenunciaId || formData.tipoDenunciaId === "") {
    //   errors.tipoDenunciaId = "El tipo de denuncia es obligatorio";
    // }

    // if (!formData.fechaDenuncia || formData.fechaDenuncia === "") {
    //   errors.fechaDenuncia = "La fecha de denuncia es obligatoria";
    // }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveDenuncia = async () => {
    setSaveError(null);
    const errors = denunciaFormStore.validateAll();
    const tieneErrores = Object.values(errors).some((error) => error);
    console.log("DATA ENVIADA:", denunciaFormStore.getValues());
    if (tieneErrores) {
      setSaveError("Por favor, complete todos los campos obligatorios");
      return;
    }

    setDenunciaStatus("saving");

    try {
      // let formDataAux = { ...formData };
      // formDataAux.coordenadasEstablecimiento = coordenadasPoligonosList;
      // const result = await saveDenuncia(formDataAux, procesoId, denunciaId);

      // if (!result.success) {
      //   throw new Error(result.error || "Error al guardar la denuncia");
      // }

      // if (result.data) {
      //   if (!procesoId && result.data.procesoInfraccionalId) {
      //     setProcesoId(result.data.procesoInfraccionalId);
      //   }

      //   setDenunciaId(result.data.id);
      // setDenunciaData(formData);

      const result = await saveDenuncia(
        denunciaFormStore.getValues(),
        procesoId,
        denunciaId,
      );

      if (!result.success) {
        throw new Error(result.error || "Error al guardar la denuncia");
      }

      if (result.data) {
        if (!procesoId && result.data.procesoInfraccionalId) {
          setProcesoId(result.data.procesoInfraccionalId);
        }

        setDenunciaId(result.data.id);
      }

      setDenunciaStatus("saved");
      persistProcesoToSession();
    } catch (err) {
      console.error("Error al guardar denuncia:", err);
      setSaveError(
        err instanceof Error ? err.message : "Error desconocido al guardar",
      );
      setDenunciaStatus("error");
    }
  };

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

  const onDeleteCoordenada = (index: number) => {
    const coordenadasActuales = denunciaFormStore.getValue(
      "coordenadasEstablecimiento",
    );
    const nuevasCoordenadas = coordenadasActuales.filter(
      (_: any, i: number) => i !== index,
    );
    denunciaFormStore.setValue("coordenadasEstablecimiento", nuevasCoordenadas);
    resetCoordenada();
  };

  const onUpdateCoordenada = (
    coordenada: ICoordenadaPoligonoNumber,
    index: number,
  ) => {
    setIsUpdatingCoordenada(true);
    setIndexCoordenadaEditar(index);
    console.log(indexCoordenadaEditar);
    console.log(index);
    coordenadasFormStore.initialize(coordenada);
  };

  const resetCoordenada = () => {
    coordenadasFormStore.initialize({
      longitud: "",
      latitud: "",
    });
  };

  const clearCoordenadaPoligonoList = () => {
    denunciaFormStore.setValue("coordenadasEstablecimiento", []);
  };

  const handleUpdateCoordenada = () => {
    if (indexCoordenadaEditar === null) {
      return;
    }

    if (!coordenadasFormStore.validateAll()) {
      return;
    }

    const coordenadasActuales = denunciaFormStore.getValue(
      "coordenadasEstablecimiento",
    );
    const coordenadaActualizada = coordenadasFormStore.getValues();
    coordenadasActuales[indexCoordenadaEditar] = coordenadaActualizada;
    denunciaFormStore.setValue(
      "coordenadasEstablecimiento",
      coordenadasActuales,
    );

    setIsUpdatingCoordenada(false);
    resetCoordenada();
  };

  const handleCoordenadasPoligonoMapa = () => {
    const coordenadaLista: any[] = !denunciaFormStore.getValue(
      "coordenadasEstablecimiento",
    )
      ? []
      : denunciaFormStore.getValue("coordenadasEstablecimiento").length === 0
        ? []
        : denunciaFormStore
            .getValue("coordenadasEstablecimiento")
            .map((coordenada: any) => [
              coordenada.longitud,
              coordenada.latitud,
            ]);
    return coordenadaLista;
  };

  const getNombreFiscalizador = (id: string): string => {
    const { full_name } = user ?? {};
    const nombresFiscalizador: any = {
      "1": "Inspector Externo-Carabinero",
      "2": full_name,
      "3": "Inspector Externo-CONAF",
    };

    const isFiscalizadorExterno = nombresFiscalizador[id];

    // Si no es de este tipo, mandar peticion a buscar al usuario logeado.
    return isFiscalizadorExterno ?? "";
  };

  const handleChangeTipoDenuncia = (e: string) => {
    const nombreFiscalizador = getNombreFiscalizador(
      denunciaFormStore.getValue("tipoDenunciaId"),
    );
    denunciaFormStore.setValue("nombreInspector", nombreFiscalizador);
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
            <ObserverInput
              store={denunciaFormStore}
              field="numeroExpediente"
              label="Número de expediente"
              placeholder="Ingrese el número de expediente"
              readOnly={true}
              required={true}
              className={
                denunciaFormStore.getError("numeroExpediente")
                  ? "border-red-500"
                  : ""
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Tipo de Denuncia <span className="text-red-500">*</span>
            </label>
            <ObserverSelect
              store={denunciaFormStore}
              field="tipoDenunciaId"
              label="Tipo de denuncia"
              placeholder="Seleccione tipo de denuncia"
              onValueChange={handleChangeTipoDenuncia}
              className={
                denunciaFormStore.getError("tipoDenunciaId")
                  ? "border-red-500"
                  : ""
              }
            >
              <option value="">Seleccionar tipo de denuncia</option>
              {tiposDenuncia.map((tipo) => (
                <option key={tipo.id} value={tipo.id.toString()}>
                  {tipo.nombre}
                </option>
              ))}
            </ObserverSelect>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Fecha de Denuncia <span className="text-red-500">*</span>
            </label>
            <DatePicker
              disabledDates={{ after: limitesFechaDatePicker.after }}
              onDateChange={(e) =>
                handleDateChange(denunciaFormStore, "fechaDenuncia", e)
              }
            />
            {denunciaFormStore.getError("fechaDenuncia") && (
              <p className="text-red-500 text-xs mt-1">
                {denunciaFormStore.getError("fechaDenuncia")}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Fecha de Audiencia
            </label>
            <DatePicker
              disabledDates={{ before: limitesFechaDatePicker.before }}
              onDateChange={(e) =>
                handleDateChange(denunciaFormStore, "fechaAudiencia", e)
              }
            />
            {denunciaFormStore.getError("fechaAudiencia") && (
              <p className="text-red-500 text-xs mt-1">
                {denunciaFormStore.getError("fechaAudiencia")}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Número ADC/Denuncia <span className="text-red-500">*</span>
            </label>
            <ObserverInput
              type="text"
              store={denunciaFormStore}
              field="numeroAdc"
              label="Número ADC"
              maxLength={15}
              placeholder="Ingrese el número ADC"
              className={
                denunciaFormStore.getError("numeroAdc") ? "border-red-500" : ""
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Número de Fiscalización
            </label>
            <ObserverInput
              type="text"
              store={denunciaFormStore}
              label="Número de fiscalización"
              field="numeroFiscalizacion"
              maxLength={15}
              placeholder="Ingrese el número de fiscalización"
              className={
                denunciaFormStore.getError("numeroFiscalizacion")
                  ? "border-red-500"
                  : ""
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Nombre del Inspector <span className="text-red-500">*</span>
            </label>
            <ObserverInput
              type="text"
              field="nombreInspector"
              label="Nombre del Inspector"
              store={denunciaFormStore}
              placeholder="Ingrese el nombre del inspector"
              className={
                denunciaFormStore.getError("nombreInspector")
                  ? "border-red-500"
                  : ""
              }
              readOnly={true}
            />
          </div>

          <div className="block">
            <label className="block text-sm font-medium mb-2">Oficina</label>
            <ObserverInput
              type="text"
              store={denunciaFormStore}
              field="oficina"
              label="Oficina Sectorial"
              placeholder="Ingrese la oficina"
              className={
                denunciaFormStore.getError("oficina") ? "border-red-500" : ""
              }
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">
              Coordenadas del Lugar Controlado
            </label>
            <ObserverInput
              type="text"
              store={denunciaFormStore}
              field="coordenadasLugarControlado"
              label="Coordenadas del lugar controlado"
              placeholder="Ej: -33.4489, -70.6693"
              className={
                denunciaFormStore.getError("coordenadasLugarControlado")
                  ? "border-red-500"
                  : ""
              }
            />
          </div>

          <div className="col-span-1 md:col-span-2">
            <label className="block text-sm font-medium mb-2">
              Coordenadas del Establecimiento
            </label>
            <div className="col-span-2">
              <div>
                <label className="block text-sm font-small mb-2">
                  Longitud
                </label>

                <ObserverInput
                  type="number"
                  store={coordenadasFormStore}
                  field="longitud"
                  label="Longitud"
                  placeholder="Ej: -33.4489"
                  min={-180}
                  max={180}
                  className={
                    coordenadasFormStore.getError("longitud")
                      ? "border-red-500"
                      : ""
                  }
                />
              </div>
              <div>
                <div>
                  <label className="block text-sm font-small mb-2">
                    Latitud
                  </label>

                  <ObserverInput
                    type="number"
                    store={coordenadasFormStore}
                    field="latitud"
                    label="Latitud"
                    placeholder="Ej: -70.6693"
                    min={-90}
                    max={90}
                    className={
                      coordenadasFormStore.getError("latitud")
                        ? "border-red-500"
                        : ""
                    }
                  />
                </div>
              </div>
            </div>
            {fieldErrors.coordenada && (
              <p className="text-red-500 text-xs mt-1">
                <ErrorMessage mensaje={fieldErrors?.coordenada} />
              </p>
            )}
            <div className="flex justify-between">
              {!isUpdatingCoordenada ? (
                <Button
                  onClick={handleAddCoordenadaPoligono}
                  className="mt-2 bg-green-700 hover:bg-green-800"
                >
                  Agregar
                </Button>
              ) : (
                <Button
                  onClick={handleUpdateCoordenada}
                  className="mt-2 bg-amber-400 hover:bg-amber-500"
                >
                  {" "}
                  Actualizar{" "}
                </Button>
              )}
              <Button
                onClick={resetCoordenada}
                className="mt-2 bg-gray-300 hover:bg-gray-400 text-black"
              >
                Limpiar
              </Button>

              <Button
                onClick={clearCoordenadaPoligonoList}
                className="mt-2 bg-slate-700 hover:bg-slate-900 text-white"
              >
                Limpiar Lista
              </Button>
            </div>
          </div>

          <div className="col-span-1 md:col-span-2 border rounded-lg overflow-hidden">
            <Table className="w-full">
              <TableHeader>
                <TableRow>
                  <TableHead>Longitud</TableHead>
                  <TableHead>Latitud</TableHead>
                  <TableHead className="text-right" colSpan={2}>
                    Acciones
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {denunciaFormStore.getValue("coordenadasEstablecimiento")
                  .length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center py-8 text-muted-foreground"
                    >
                      No hay coordenadas registradas. Haga clic en "Agregar"
                      para comenzar.
                    </TableCell>
                  </TableRow>
                ) : (
                  denunciaFormStore
                    .getValue("coordenadasEstablecimiento")
                    .map((coordenada: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>{coordenada.longitud}</TableCell>
                        <TableCell>{coordenada.latitud}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="secondary"
                            size="sm"
                            className="border border-rounded text-white bg-amber-400 hover:bg-amber-500 hover:text-white"
                            onClick={() =>
                              onUpdateCoordenada(coordenada, index)
                            }
                          >
                            <Edit className="h-4 w-4" />
                            Modificar
                          </Button>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="destructive"
                            size="sm"
                            className="border border-rounded text-white bg-red-600 hover:bg-red-700 hover:text-white"
                            onClick={() => onDeleteCoordenada(index)}
                          >
                            <Trash className="h-4 w-4" />
                            Eliminar
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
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
            Denuncia guardada exitosamente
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
      <div>
        <h2> Mapa </h2>
        <MapComponent
          coordenadas={denunciaFormStore.getValue("coordenadasLugarControlado")}
          coordenadasEstablecimiento={handleCoordenadasPoligonoMapa()}
        />
      </div>
    </div>
  );
}
