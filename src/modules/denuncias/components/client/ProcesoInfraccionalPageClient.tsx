// "use client";

// import React, { useState, useEffect, useRef } from "react";
// import { Button } from "@/global/components/ui/Button";
// import { DatosDenunciaForm } from "./DatosDenunciaForm";
// import { DatosDenunciadoForm } from "./DatosDenunciadoForm";
// import { DatosRetencionesList } from "./DatosRetencionesList";
// import { ProcesoInfraccionalData } from "@/global/interfaces/proceso_infraccional_data";
// import { DenunciaFormData } from "@/global/interfaces/denuncia_form_data";
// import { DenunciadoFormData } from "@/global/interfaces/denunciado_form_data";
// import { RetencionFormData } from "@/global/interfaces/retencion_form_data";
// import { useProcesoInfraccional } from "@/global/context/ProcesoInfraccionalContext";
// import { Check, Circle, Loader2 } from "lucide-react";
// const { unlockNumeroExpediente } = await import(
//   "@/modules/denuncias/actions/proceso_infraccional"
// );
// const { generateNumeroExpediente } = await import(
//   "@/modules/denuncias/actions/proceso_infraccional"
// );

// export function ProcesoInfraccionalPageClient() {
//   const [formView, setFormView] = useState<string>("denuncia");
//   const [isSaving, setIsSaving] = useState(false);
//   const [saveSuccess, setSaveSuccess] = useState(false);
//   const [isLoadingProceso, setIsLoadingProceso] = useState(true);

//   const {
//     denunciaStatus,
//     denunciadoStatus,
//     denunciaId,
//     denunciadoId,
//     procesoId,
//     denunciaData,
//     denunciadoData,
//     numeroExpediente,
//     setNumeroExpediente,
//     loadProcesoFromSession,
//     cleanupProceso,
//   } = useProcesoInfraccional();
//   const [procesoData, setProcesoData] = useState<ProcesoInfraccionalData>({
//     denuncia: {
//       numeroExpediente: numeroExpediente,
//       tipoDenunciaId: "",
//       numeroAdc: "",
//       numeroFiscalizacion: "",
//       nombreInspector: "",
//       oficina: "",
//       fechaDenuncia: "",
//       coordenadasLugarControlado: "",
//       coordenadasEstablecimiento: [],
//       fechaAudiencia: "",
//       activo: true,
//     },
//     denunciado: {
//       tipoIdentificacionId: "",
//       identificacion: "",
//       tipoPersonaId: "",
//       nombre: "",
//       primerApellido: "",
//       segundoApellido: "",
//       domicilio: "",
//       telefono: "",
//       region: "",
//       comuna: "",
//       correo: "",
//       nacionalidadId: "",
//       representanteLegal: "",
//       rutRepresentanteLegal: "",
//       activo: true,
//     },
//     retenciones: [],
//   });

//   useEffect(() => {
//     const loadData = async () => {
//       try {
//         await loadProcesoFromSession();

//         // Si no hay número de expediente en el contexto, generar uno nuevo
//         if (!numeroExpediente) {
//           const regionCodigo = 12; // Región por defecto, ajustar según necesidad
//           const result = await generateNumeroExpediente(regionCodigo);

//           if (result.success && result.data?.rol) {
//             setNumeroExpediente(result.data.rol);
//           } else {
//             console.error(
//               "Error al generar número de expediente:",
//               result.error,
//             );
//           }
//         }
//       } catch (error) {
//         console.error("Error loading proceso from session:", error);
//       } finally {
//         setIsLoadingProceso(false);
//       }
//     };

//     loadData();
//   }, []);

//   const numeroExpedienteRef = useRef(numeroExpediente);
//   const denunciaStatusRef = useRef(denunciaStatus);
//   const denunciadoStatusRef = useRef(denunciadoStatus);
//   const denunciaIdRef = useRef(denunciaId);
//   const denunciadoIdRef = useRef(denunciadoId);
//   const procesoIdRef = useRef(procesoId);

//   useEffect(() => {
//     numeroExpedienteRef.current = numeroExpediente;
//     denunciaStatusRef.current = denunciaStatus;
//     denunciadoStatusRef.current = denunciadoStatus;
//     denunciaIdRef.current = denunciaId;
//     denunciadoIdRef.current = denunciadoId;
//     procesoIdRef.current = procesoId;
//   }, [
//     numeroExpediente,
//     denunciaStatus,
//     denunciadoStatus,
//     denunciaId,
//     denunciadoId,
//     procesoId,
//   ]);

//   useEffect(() => {
//     return () => {
//       const { current: numeroExpediente } = numeroExpedienteRef;
//       const { current: denunciaStatus } = denunciaStatusRef;
//       const { current: denunciadoStatus } = denunciadoStatusRef;
//       const { current: denunciaId } = denunciaIdRef;
//       const { current: denunciadoId } = denunciadoIdRef;
//       const { current: procesoId } = procesoIdRef;

//       const hasIds = denunciaId || denunciadoId || procesoId;
//       const anySaved =
//         denunciaStatus === "saved" || denunciadoStatus === "saved";

//       if (!numeroExpediente) return;

//       if (!anySaved && !hasIds) {
//         unlockNumeroExpediente(numeroExpediente);
//         cleanupProceso();
//       } else if (anySaved || hasIds) {
//         cleanupProceso();
//       }
//     };
//   }, []);

//   useEffect(() => {
//     if (!isLoadingProceso && denunciaData) {
//       setProcesoData((prev) => ({
//         ...prev,
//         denuncia: denunciaData,
//       }));
//     }
//   }, [denunciaData, isLoadingProceso]);

//   useEffect(() => {
//     if (!isLoadingProceso && denunciadoData) {
//       setProcesoData((prev) => ({
//         ...prev,
//         denunciado: denunciadoData,
//       }));
//     }
//   }, [denunciadoData, isLoadingProceso]);

//   const handleFormView = (form: string) => {
//     setFormView(form);
//   };

//   const handleDenunciaChange = (field: keyof DenunciaFormData, value: any) => {
//     setProcesoData((prev) => ({
//       ...prev,
//       denuncia: {
//         ...prev.denuncia,
//         [field]: value,
//       },
//     }));
//   };

//   const handleDenunciadoChange = (
//     field: keyof DenunciadoFormData,
//     value: any,
//   ) => {
//     setProcesoData((prev) => ({
//       ...prev,
//       denunciado: {
//         ...prev.denunciado,
//         [field]: value,
//       },
//     }));
//   };

//   const handleAddRetencion = (retencion: RetencionFormData) => {
//     console.log("handleAddRetencion called with:", retencion);
//     setProcesoData((prev) => {
//       const updatedData = {
//         ...prev,
//         retenciones: [...prev.retenciones, retencion],
//       };
//       console.log("Updated proceso data:", updatedData);
//       return updatedData;
//     });
//   };

//   const handleUpdateRetencion = (
//     index: number,
//     retencion: RetencionFormData,
//   ) => {
//     setProcesoData((prev) => ({
//       ...prev,
//       retenciones: prev.retenciones.map((r, i) =>
//         i === index ? retencion : r,
//       ),
//     }));
//   };

//   const handleDeleteRetencion = (index: number) => {
//     setProcesoData((prev) => ({
//       ...prev,
//       retenciones: prev.retenciones.filter((_, i) => i !== index),
//     }));
//   };

//   const handleNext = async () => {
//     setIsSaving(true);
//     setSaveSuccess(false);

//     try {
//       const response = await fetch(
//         "https://jsonplaceholder.typicode.com/posts",
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({
//             procesoInfraccional: procesoData,
//             formView: formView,
//             timestamp: new Date().toISOString(),
//           }),
//         },
//       );

//       if (!response.ok) {
//         const errorMessage = `Error del servidor: ${response.status} ${response.statusText}`;
//         console.error(errorMessage);
//         alert(
//           `No se pudo guardar los datos. ${errorMessage}\nPor favor, intente nuevamente.`,
//         );
//         return;
//       }

//       const data = await response.json();
//       console.log("Estado guardado exitosamente:", data);
//       setSaveSuccess(true);

//       setTimeout(() => {
//         setSaveSuccess(false);
//         if (formView === "denuncia") {
//           setFormView("denunciado");
//         } else if (formView === "denunciado") {
//           setFormView("retenciones");
//         }
//       }, 800);
//     } catch (error) {
//       console.error("Error al guardar el estado:", error);
//       const errorMsg =
//         error instanceof Error ? error.message : "Error desconocido";
//       alert(
//         `Error de conexión: ${errorMsg}\nPor favor, verifique su conexión e intente nuevamente.`,
//       );
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const handlePrevious = () => {
//     if (formView === "denunciado") {
//       setFormView("denuncia");
//     } else if (formView === "retenciones") {
//       setFormView("denunciado");
//     }
//   };

//   const getNextButtonText = () => {
//     if (isSaving) return "Guardando...";
//     if (saveSuccess) return "✓ Guardado";
//     if (formView === "denuncia") return "Siguiente: Denunciado";
//     if (formView === "denunciado") return "Siguiente: Retenciones";
//     return "Finalizar";
//   };

//   const getProgressPercentage = () => {
//     if (formView === "denuncia") return 33;
//     if (formView === "denunciado") return 66;
//     return 100;
//   };

//   const showPreviousButton = formView !== "denuncia";
//   const showNextButton = formView !== "retenciones";

//   const getTabStatusIcon = (tab: string) => {
//     if (tab === "denuncia") {
//       if (denunciaStatus === "saving") {
//         return <Loader2 className="h-4 w-4 animate-spin ml-2" />;
//       }
//       if (denunciaStatus === "saved" && denunciaId) {
//         return <Check className="h-4 w-4 text-green-600 ml-2" />;
//       }
//       return <Circle className="h-4 w-4 text-gray-400 ml-2" />;
//     }

//     if (tab === "denunciado") {
//       if (denunciadoStatus === "saving") {
//         return <Loader2 className="h-4 w-4 animate-spin ml-2" />;
//       }
//       if (denunciadoStatus === "saved" && denunciadoId) {
//         return <Check className="h-4 w-4 text-green-600 ml-2" />;
//       }
//       return <Circle className="h-4 w-4 text-gray-400 ml-2" />;
//     }

//     return <Circle className="h-4 w-4 text-gray-400 ml-2" />;
//   };

//   if (isLoadingProceso) {
//     return (
//       <div className="flex items-center justify-center py-12">
//         <div className="text-center">
//           <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
//           <p className="text-sm text-muted-foreground">
//             Cargando datos del proceso...
//           </p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6 w-full">
//       <div className="flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold">Información de Denuncias</h1>
//           <p className="text-sm text-muted-foreground mt-1">
//             Complete todos los formularios para crear el proceso infraccional
//           </p>
//         </div>
//       </div>

//       <div className="w-full bg-gray-200 rounded-full h-2">
//         <div
//           className="bg-blue-600 h-2 rounded-full transition-all duration-500"
//           style={{ width: `${getProgressPercentage()}%` }}
//         ></div>
//       </div>
//       <div className="flex gap-2">
//         <Button
//           onClick={() => handleFormView("denuncia")}
//           variant={formView === "denuncia" ? "default" : "outline"}
//           className="flex items-center"
//         >
//           Denuncia
//           {getTabStatusIcon("denuncia")}
//         </Button>
//         <Button
//           onClick={() => handleFormView("denunciado")}
//           variant={formView === "denunciado" ? "default" : "outline"}
//           className="flex items-center"
//         >
//           Denunciado
//           {getTabStatusIcon("denunciado")}
//         </Button>
//         <Button
//           onClick={() => handleFormView("retenciones")}
//           variant={formView === "retenciones" ? "default" : "outline"}
//           className="flex items-center"
//         >
//           Retenciones
//           {getTabStatusIcon("retenciones")}
//         </Button>
//       </div>
//       <div className="flex w-full gap-2">
//         {formView === "denuncia" && (
//           <DatosDenunciaForm
//             formData={procesoData.denuncia}
//             onChange={handleDenunciaChange}
//           />
//         )}
//         {formView === "denunciado" && (
//           <DatosDenunciadoForm
//             formData={procesoData.denunciado}
//             onChange={handleDenunciadoChange}
//           />
//         )}
//         {formView === "retenciones" && (
//           <DatosRetencionesList
//             retenciones={procesoData.retenciones}
//             onAdd={handleAddRetencion}
//             onUpdate={handleUpdateRetencion}
//             onDelete={handleDeleteRetencion}
//           />
//         )}
//       </div>

//       <div className="flex justify-between items-center pt-6 border-t">
//         <div>
//           {showPreviousButton && (
//             <Button variant="outline" onClick={handlePrevious}>
//               Anterior
//             </Button>
//           )}
//         </div>
//         <div className="flex gap-2">
//           {showNextButton && (
//             <Button onClick={handleNext} disabled={isSaving}>
//               {getNextButtonText()}
//             </Button>
//           )}
//           {formView === "retenciones" && (
//             <Button variant="default" onClick={handleNext} disabled={isSaving}>
//               {isSaving
//                 ? "Guardando..."
//                 : saveSuccess
//                   ? "✓ Guardado"
//                   : "Guardar Proceso"}
//             </Button>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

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
      }
    } catch (error) {
      console.error("Error al guardar:", error);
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
        } else {
          console.error(
            "Error al generar número de expediente:",
            resultado.error,
          );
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
    console.log("handleAddRetencion called with:", retencion);
    setProcesoData((prev) => {
      const updatedData = {
        ...prev,
        retenciones: [...prev.retenciones, retencion],
      };
      console.log("Updated proceso data:", updatedData);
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
          {/* {getTabStatusIcon("denuncia")} */}
        </Button>
        <Button
          onClick={() => handleFormView("denunciado")}
          variant={formView === "denunciado" ? "default" : "outline"}
          className="flex items-center"
        >
          Denunciado
          {/* {getTabStatusIcon("denunciado")} */}
        </Button>
        <Button
          onClick={() => handleFormView("retenciones")}
          variant={formView === "retenciones" ? "default" : "outline"}
          className="flex items-center"
        >
          Retenciones
          {/* {getTabStatusIcon("retenciones")} */}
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
