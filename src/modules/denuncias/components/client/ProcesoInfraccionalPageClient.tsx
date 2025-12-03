"use client";
import { useEffect, useState } from "react";
import { useDenunciaForm } from "@/stores/denuncia/useDenunciaForm";
import {
  generateNumeroExpediente,
  unlockNumeroExpediente,
} from "../../actions/proceso_infraccional";
import { Button } from "@/global/components/ui";
import { DatosDenunciaForm } from "./DatosDenunciaForm2";
import { DatosDenunciadoForm } from "./DatosDenunciadoForm2";
import { denunciaFormStore } from "@/stores/denuncia/denunciaFormStore";
import { useProcesoInfraccional } from "@/global/context/ProcesoInfraccionalContext";
import { RetencionFormData } from "@/global/interfaces/retencion_form_data";
import { DatosRetencionesList } from "./DatosRetencionesList";
import { denunciadoFormStore } from "@/stores/denunciado/denunciadoFormStore";
import { Check, Circle, Loader2 } from "lucide-react";

export function ProcesoInfraccionalPageClient() {
  const { values, errors, setValue, validateAll } = useDenunciaForm();
  const numeroExpediente = values.numeroExpediente;
  const [formView, setFormView] = useState<string>("denuncia");
  const {
    denunciaStatus,
    denunciadoStatus,
    denunciaId,
    denunciadoId,
    procesoId,
    denunciaData,
    denunciadoData,
    setNumeroExpediente,
    setProcesoId,
    setDenunciaId,
    setDenunciadoId,
    setDenunciaStatus,
    setDenunciadoStatus,
    setDenunciaData,
    setDenunciadoData,
    loadProcesoFromSession,
    cleanupProceso,
    persistProcesoToSession,
  } = useProcesoInfraccional();
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isLoadingProceso, setIsLoadingProceso] = useState(true);
  const [retencionesStatus, setRetencionesStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");

  const handleFormView = (form: string) => {
    setFormView(form);
  };
  const [procesoData, setProcesoData] = useState<any>({
    retenciones: [],
  });

  const showPreviousButton = formView !== "denuncia";
  const showNextButton = formView !== "retenciones";

  const handleNext = async () => {
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      if (formView === "denuncia") {
        // Validar y guardar denuncia
        const errors = denunciaFormStore.validateAll();
        const tieneErrores = Object.values(errors).some((error) => error);

        if (tieneErrores) {
          setIsSaving(false);
          setDenunciaStatus("error");
          return;
        }

        // Obtener los valores del formulario
        const denunciaValues = denunciaFormStore.getValues();

        // Importar dinámicamente la función de guardado
        const { saveDenuncia } = await import(
          "../../actions/proceso_infraccional"
        );

        const result = await saveDenuncia(
          denunciaValues,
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

          // Guardar los datos completos en el contexto
          setDenunciaData(denunciaValues);
        }

        setDenunciaStatus("saved");

        // Persistir en sessionStorage después de actualizar todos los valores
        persistProcesoToSession();

        setSaveSuccess(true);

        setTimeout(() => {
          setSaveSuccess(false);
          setFormView("denunciado");
        }, 800);
      } else if (formView === "denunciado") {
        // Validar y guardar denunciado
        const errors = denunciadoFormStore.validateAll();
        const tieneErrores = Object.values(errors).some((error) => error);

        if (tieneErrores) {
          setIsSaving(false);
          setDenunciadoStatus("error");
          return;
        }

        // Obtener los valores del formulario
        const denunciadoValues = denunciadoFormStore.getValues();

        // Importar dinámicamente la función de guardado
        const { saveDenunciado } = await import(
          "../../actions/proceso_infraccional"
        );

        const result = await saveDenunciado(
          denunciadoValues,
          procesoId,
          numeroExpediente,
          denunciadoId,
        );

        if (!result.success) {
          throw new Error(result.error || "Error al guardar el denunciado");
        }

        if (result.data) {
          if (!procesoId && result.data.procesoInfraccionalId) {
            setProcesoId(result.data.procesoInfraccionalId);
          }
          setDenunciadoId(result.data.id);

          // Guardar los datos completos en el contexto
          setDenunciadoData(denunciadoValues);
        }

        setDenunciadoStatus("saved");

        // Persistir en sessionStorage después de actualizar todos los valores
        persistProcesoToSession();

        setSaveSuccess(true);

        setTimeout(() => {
          setSaveSuccess(false);
          setFormView("retenciones");
        }, 800);
      } else if (formView === "retenciones") {
        // Simulación de guardado de retenciones
        setRetencionesStatus("saving");

        // Simular un delay de guardado
        await new Promise((resolve) => setTimeout(resolve, 800));

        setRetencionesStatus("saved");
        setSaveSuccess(true);

        setTimeout(() => {
          setSaveSuccess(false);
        }, 2000);
      }
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : "Error desconocido";

      if (formView === "denuncia") {
        setDenunciaStatus("error");
      } else if (formView === "denunciado") {
        setDenunciadoStatus("error");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrevious = () => {
    if (formView === "denunciado") {
      setFormView("denuncia");
    } else if (formView === "retenciones") {
      setFormView("denunciado");
    }
  };

  const getNextButtonText = () => {
    if (isSaving) return "Guardando...";
    if (saveSuccess) return "✓ Guardado";
    if (formView === "denuncia") return "Siguiente: Denunciado";
    if (formView === "denunciado") return "Siguiente: Retenciones";
    return "Finalizar";
  };

  useEffect(() => {
    const loadData = async () => {
      if (!numeroExpediente) {
        const regionCodigo = 12; // Región por defecto, ajustar según necesidad
        const resultado = await generateNumeroExpediente(regionCodigo);
        if (resultado.success && resultado.data?.rol) {
          setNumeroExpediente(resultado.data.rol);
          setValue("numeroExpediente", resultado.data.rol);
        }
      }
    };

    loadData();
  }, [numeroExpediente]);

  useEffect(() => {
    return () => {
      if (numeroExpediente) {
        unlockNumeroExpediente(numeroExpediente);
      }
    };
  }, [numeroExpediente]);

  const handleAddRetencion = (retencion: RetencionFormData) => {
    setProcesoData((prev) => {
      const updatedData = {
        ...prev,
        retenciones: [...prev.retenciones, retencion],
      };
      return updatedData;
    });
  };

  const handleUpdateRetencion = (
    index: number,
    retencion: RetencionFormData,
  ) => {
    setProcesoData((prev) => ({
      ...prev,
      retenciones: prev.retenciones.map((r, i) =>
        i === index ? retencion : r,
      ),
    }));
  };

  const handleDeleteRetencion = (index: number) => {
    setProcesoData((prev) => ({
      ...prev,
      retenciones: prev.retenciones.filter((_, i) => i !== index),
    }));
  };

  const getTabStatusIcon = (tab: string) => {
    if (tab === "denuncia") {
      if (denunciaStatus === "saving") {
        return <Loader2 className="h-4 w-4 animate-spin ml-2" />;
      }
      if (denunciaStatus === "saved" && denunciaId) {
        return <Check className="h-4 w-4 text-green-600 ml-2" />;
      }
      return <Circle className="h-4 w-4 text-gray-400 ml-2" />;
    }

    if (tab === "denunciado") {
      if (denunciadoStatus === "saving") {
        return <Loader2 className="h-4 w-4 animate-spin ml-2" />;
      }
      if (denunciadoStatus === "saved" && denunciadoId) {
        return <Check className="h-4 w-4 text-green-600 ml-2" />;
      }
      return <Circle className="h-4 w-4 text-gray-400 ml-2" />;
    }

    if (tab === "retenciones") {
      if (retencionesStatus === "saving") {
        return <Loader2 className="h-4 w-4 animate-spin ml-2" />;
      }
      if (retencionesStatus === "saved") {
        return <Check className="h-4 w-4 text-green-600 ml-2" />;
      }
      return <Circle className="h-4 w-4 text-gray-400 ml-2" />;
    }

    return <Circle className="h-4 w-4 text-gray-400 ml-2" />;
  };

  return (
    <div className="space-y-6 w-full">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Información de Denuncias</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Complete todos los formularios para crear el proceso infraccional
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button
          onClick={() => handleFormView("denuncia")}
          variant={formView === "denuncia" ? "default" : "outline"}
          className="flex items-center"
        >
          Denuncia
          {getTabStatusIcon("denuncia")}
        </Button>
        <Button
          onClick={() => handleFormView("denunciado")}
          variant={formView === "denunciado" ? "default" : "outline"}
          className="flex items-center"
        >
          Denunciado
          {getTabStatusIcon("denunciado")}
        </Button>
        <Button
          onClick={() => handleFormView("retenciones")}
          variant={formView === "retenciones" ? "default" : "outline"}
          className="flex items-center"
        >
          Retenciones
          {getTabStatusIcon("retenciones")}
        </Button>
      </div>
      <div className="flex w-full gap-2">
        {formView === "denuncia" && <DatosDenunciaForm />}
        {formView === "denunciado" && <DatosDenunciadoForm />}
        {formView === "retenciones" && (
          <DatosRetencionesList
            retenciones={procesoData.retenciones}
            onAdd={handleAddRetencion}
            onUpdate={handleUpdateRetencion}
            onDelete={handleDeleteRetencion}
            retencionesStatus={retencionesStatus}
          />
        )}
      </div>

      <div className="flex justify-between items-center pt-6 border-t">
        <div>
          {showPreviousButton && (
            <Button variant="outline" onClick={handlePrevious}>
              Anterior
            </Button>
          )}
        </div>
        <div className="flex gap-2">
          {showNextButton && (
            <Button onClick={handleNext} disabled={isSaving}>
              {getNextButtonText()}
            </Button>
          )}
          {formView === "retenciones" && (
            <Button variant="default" onClick={handleNext} disabled={isSaving}>
              {isSaving
                ? "Guardando..."
                : saveSuccess
                  ? "✓ Guardado"
                  : "Guardar Proceso"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
