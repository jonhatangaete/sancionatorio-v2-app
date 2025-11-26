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
import { ObserverInput } from "@/global/components/ui/ObserverInput";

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

export function DatosDenunciaForm({
  formData,
  onChange,
}: DatosDenunciaFormProps) {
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

  useEffect(() => {
    fetchTiposDenuncia();
  }, []);

  // Sincronizar el número de expediente del contexto con el formulario
  useEffect(() => {
    if (numeroExpediente && numeroExpediente !== formData.numeroExpediente) {
      onChange("numeroExpediente", numeroExpediente);
    }
  }, [numeroExpediente]);

  useEffect(() => {
    denunciaFormStore.initialize({
      numeroExpediente2: "",
    });
  }, []);

  const handleSubmitStore = () => {
    const errors = denunciaFormStore.validateAll();
    const tieneErrores = Object.values(errors).some((error) => error);
    if (tieneErrores) {
      alert("Hay errores en el formulario");
      return;
    }

    console.log("DATA ENVIADA:", denunciaFormStore.getValues());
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

  const handleChangeCoordenadaPoligono = (
    field: keyof ICoordenadaPoligonoForm,
    value: any,
  ) => {
    let cleanedValue = value;
    const isNumericKey = ["longitud", "latitud"];
    if (isNumericKey.includes(field)) {
      cleanedValue = value.replace(/[^0-9.-]/g, "");

      cleanedValue = cleanedValue
        .replace(/(?!^)-/g, "")
        .replace(/(\..*)\./g, "$1");
    }

    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }

    setCoordenadaPoligono((prev) => ({ ...prev, [field]: cleanedValue }));
  };

  const handleAddCoordenadaPoligono = () => {
    if (!validateValueCoordenadaPoligono()) {
      return;
    }

    const coordenadaPoligonoNumber: ICoordenadaPoligonoNumber = {
      id: coordenadasPoligonosList.length + 1,
      longitud: parseFloat(coordenadaPoligono.longitud),
      latitud: parseFloat(coordenadaPoligono.latitud),
    };

    setCoordenadaPoligono((prev) => ({ ...prev, id: prev.id + 1 }));
    setCoordenadasPoligonosList((prev) => [...prev, coordenadaPoligonoNumber]);
    resetCoordenadaPoligono();
  };

  const validateValueCoordenadaPoligono = (): boolean => {
    const errors: Record<string, string> = {};
    if (!coordenadaPoligono.longitud) {
      errors.longitud = "La longitud es obligatoria";
    }
    if (!coordenadaPoligono.latitud) {
      errors.latitud = "La latitud es obligatoria";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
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
      let formDataAux = { ...formData };
      formDataAux.coordenadasEstablecimiento = coordenadasPoligonosList;
      const result = await saveDenuncia(formDataAux, procesoId, denunciaId);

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

  const parseCoordenadasNumberToForm = (
    coordenada: ICoordenadaPoligonoNumber,
  ) => {
    return {
      id: coordenada.id,
      longitud: coordenada.longitud.toString(),
      latitud: coordenada.latitud.toString(),
    };
  };

  const parseCoordenadasFormToNumber = (
    coordenada: ICoordenadaPoligonoForm,
  ) => {
    return {
      id: coordenada.id,
      longitud: parseFloat(coordenada.longitud),
      latitud: parseFloat(coordenada.latitud),
    };
  };

  const onDeleteCoordenada = (index: number) => {
    setCoordenadasPoligonosList((prev) => prev.filter((_, i) => i !== index));
  };

  const onUpdateCoordenada = (coordenada: ICoordenadaPoligonoNumber) => {
    setIsUpdatingCoordenada(true);
    setCoordenadaPoligono(parseCoordenadasNumberToForm(coordenada));
  };

  const resetCoordenadaPoligono = () => {
    setCoordenadaPoligono({
      id: 0,
      longitud: "",
      latitud: "",
    });
  };

  const clearCoordenadaPoligonoList = () => {
    setCoordenadasPoligonosList([]);
  };

  const handleUpdateCoordenada = () => {
    const { id } = coordenadaPoligono;
    const coordenada = coordenadaPoligono;
    setCoordenadasPoligonosList((prev) => {
      const LENGTH_BASE_LIST = 1;
      const coordenadaAux = parseCoordenadasFormToNumber(coordenada);
      return prev.map((c, i) =>
        i + LENGTH_BASE_LIST === id ? coordenadaAux : c,
      );
    });

    setIsUpdatingCoordenada(false);
    resetCoordenadaPoligono();
  };

  const handleCoordenadasPoligonoMapa = () => {
    const coordenadaLista: any[] =
      coordenadasPoligonosList.length === 0
        ? []
        : coordenadasPoligonosList.map((coordenada) => [
            coordenada.longitud,
            coordenada.latitud,
          ]);
    return coordenadaLista.length !== 0 ? coordenadaLista : [];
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
    handleChange("tipoDenunciaId", e);
    const nombreFiscalizador = getNombreFiscalizador(e);
    handleChange("nombreInspector", nombreFiscalizador);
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
              field="numeroExpediente2"
              label="Número de expediente"
              placeholder="Ingrese el número de expediente"
            />
            {/* <Button onClick={handleSubmitStore}>Enviar</Button> */}

            <label className="block text-sm font-medium mb-2">
              Número de Expediente <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              value={formData.numeroExpediente?.toString() ?? ""}
              onChange={(e) => {
                const numValue = e.target.value
                  ? parseInt(e.target.value)
                  : null;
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
              onChange={(e) => handleChangeTipoDenuncia(e.target.value)}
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
            <DatePicker
              onDateChange={(e) => handleChange("fechaDenuncia", e)}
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
            <DatePicker
              onDateChange={(e) => handleChange("fechaAudiencia", e)}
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
              onChange={() => {}}
              placeholder="Ingrese el nombre del inspector"
              className={fieldErrors.nombreInspector ? "border-red-500" : ""}
            />
            {fieldErrors.nombreInspector && (
              <p className="text-red-500 text-xs mt-1">
                {fieldErrors.nombreInspector}
              </p>
            )}
          </div>

          <div className="block">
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

          <div className="col-span-1 md:col-span-2">
            <label className="block text-sm font-medium mb-2">
              Coordenadas del Establecimiento
            </label>
            <div className="col-span-2">
              <div>
                <label className="block text-sm font-small mb-2">
                  Longitud
                </label>
                <Input
                  type="text"
                  value={coordenadaPoligono.longitud}
                  onChange={(e) =>
                    handleChangeCoordenadaPoligono("longitud", e.target.value)
                  }
                  placeholder="Ej: -33.4489"
                  className={fieldErrors.longitud ? "border-red-500" : ""}
                />
                {fieldErrors.longitud && (
                  <ErrorMessage mensaje={fieldErrors.longitud} />
                )}
              </div>
              <div>
                <div>
                  <label className="block text-sm font-small mb-2">
                    Latitud
                  </label>
                  <Input
                    type="text"
                    value={coordenadaPoligono.latitud}
                    onChange={(e) =>
                      handleChangeCoordenadaPoligono("latitud", e.target.value)
                    }
                    placeholder="Ej: -70.6693"
                    className={fieldErrors.latitud ? "border-red-500" : ""}
                  />
                  {fieldErrors.latitud && (
                    <p className="text-red-500 text-xs mt-1">
                      <ErrorMessage mensaje={fieldErrors?.latitud} />
                    </p>
                  )}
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
                onClick={resetCoordenadaPoligono}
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
                {coordenadasPoligonosList.length === 0 ? (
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
                  coordenadasPoligonosList.map((coordenada, index) => (
                    <TableRow key={index}>
                      <TableCell>{coordenada.longitud}</TableCell>
                      <TableCell>{coordenada.latitud}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          className="border border-rounded text-white bg-amber-400 hover:bg-amber-500 hover:text-white"
                          onClick={() => onUpdateCoordenada(coordenada)}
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
      <div>
        <h2> Mapa </h2>
        <MapComponent
          coordenadas={formData.coordenadasLugarControlado}
          coordenadasEstablecimiento={handleCoordenadasPoligonoMapa()}
        />
      </div>
    </div>
  );
}
