import { useProcesoInfraccional } from "@/global/context/ProcesoInfraccionalContext";
import { DenunciaFormData } from "@/global/interfaces/denuncia_form_data";
import { DenunciadoFormData } from "@/global/interfaces/denunciado_form_data";
import { apiClient, API_BASE_URL } from "@/global/lib/apiClient";

interface ProcesoInfraccional {
  id: number;
  numeroExpediente: string;
  tipoProcesoId: number | null;
  observaciones: string | null;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Denuncia {
  id: number;
  procesoInfraccionalId: number | null;
  numeroExpediente: number;
  tipoDenunciaId: number;
  numeroAdc: string | null;
  numeroFiscalizacion: string | null;
  nombreInspector: string | null;
  oficina: string | null;
  fechaDenuncia: string;
  coordenadasLugarControlado: string | null;
  fechaAudiencia: string | null;
  activo: boolean;
}

interface Denunciado {
  id: number;
  procesoInfraccionalId: number | null;
  denunciaId: number | null;
  tipoIdentificacionId: number;
  identificacion: string;
  tipoPersonaId: number;
  nombre: string;
  primerApellido: string | null;
  segundoApellido: string | null;
  domicilio: string | null;
  telefono: string | null;
  region: string | null;
  comuna: string | null;
  correo: string | null;
  nacionalidadId: number | null;
  representanteLegal: string | null;
  rutRepresentanteLegal: string | null;
  activo: boolean;
}

interface INumeroExpediente {
  id?: number;
  year: number;
  region: number;
  correlativo: number;
  rol: number;
  locked: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: any;
}

export async function createProcesoInfraccional(
  numeroExpediente: number,
): Promise<ApiResponse<ProcesoInfraccional>> {
  try {
    if (!numeroExpediente) {
      throw new Error("No se ha generado un número de expediente");
    }
    const response = await apiClient("/api/v1/procesos-infraccionales", {
      method: "POST",
      body: JSON.stringify({
        numeroExpediente: numeroExpediente.toString(),
        activo: true,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    const result = await response.json();
    return {
      success: true,
      data: result.data,
      message: "Proceso creado exitosamente",
    };
  } catch (error) {
    console.error("Error al crear proceso infraccional:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Error desconocido al crear proceso",
    };
  }
}

export async function unlockNumeroExpediente(
  numeroExpediente: number,
): Promise<ApiResponse<void>> {
  try {
    const response = await apiClient(
      `/api/v1/numero-expediente/${numeroExpediente}/unlock`,
      {
        method: "PATCH",
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    return {
      success: true,
      message: "Número de expediente desbloqueado exitosamente",
    };
  } catch (error) {
    console.error("Error al desbloquear número de expediente:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Error desconocido al desbloquear número de expediente",
    };
  }
}

export async function generateNumeroExpediente(
  region: number,
): Promise<ApiResponse<INumeroExpediente>> {
  try {
    const response = await apiClient(`/api/v1/numero-expediente/${region}`, {
      method: "POST",
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    const result = await response.json();
    return {
      success: true,
      data: result.data,
      message: "Numero expediente generado exitosamente",
    };
  } catch (error: any) {
    console.log("Error al generar numero expediente:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Error desconocido al generar numero expediente",
    };
  }
}

export async function searchDenunciasDenunciadoByIdentificacion(
  identificacion: string,
): Promise<ApiResponse<any>> {
  try {
    const response = await apiClient(
      `/api/v1/denuncias/denunciados/search?identificacion=${identificacion}`,
      {
        method: "GET",
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    const result = await response.json();
    return {
      success: true,
      data: result.data,
      message: "Denuncias del denunciado encontradas exitosamente",
    };
  } catch (error: any) {
    console.log("Error al buscar denuncias del denunciado:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Error desconocido al buscar denuncias del denunciado",
    };
  }
}

// export async function saveDenuncia(
//   data: DenunciaFormData,
//   procesoId: number | null,
//   denunciaId: number | null,
// ): Promise<ApiResponse<Denuncia>> {
//   console.log("Saving denuncia with data:", data);
//   try {
//     let currentProcesoId = procesoId;

//     if (!currentProcesoId) {
//       if (!data.numeroExpediente) {
//         throw new Error(
//           "Debe generar un número de expediente antes de guardar",
//         );
//       }
//       const procesoResult = await createProcesoInfraccional(
//         data.numeroExpediente,
//       );
//       if (!procesoResult.success || !procesoResult.data) {
//         throw new Error(procesoResult.error || "No se pudo crear el proceso");
//       }
//       currentProcesoId = procesoResult.data.id;
//     }

//     const payload = {
//       procesoInfraccionalId: currentProcesoId,
//       numeroExpediente: data.numeroExpediente || "0",
//       tipoDenunciaId: parseInt(data.tipoDenunciaId),
//       numeroAdc: data.numeroAdc || null,
//       numeroFiscalizacion: data.numeroFiscalizacion || null,
//       nombreInspector: data.nombreInspector || null,
//       oficina: data.oficina || null,
//       fechaDenuncia: data.fechaDenuncia,
//       coordenadasLugarControlado: data.coordenadasLugarControlado || null,
//       coordenadasEstablecimiento: (
//         data.coordenadasEstablecimiento || []
//       ).toString(),
//       fechaAudiencia: data.fechaAudiencia || null,
//       activo: data.activo ?? true,
//     };

//     let response;

//     if (denunciaId) {
//       response = await apiClient("/api/v1/denuncias/" + denunciaId, {
//         method: "PUT",
//         body: JSON.stringify(payload),
//       });
//     } else {
//       response = await apiClient("/api/v1/denuncias", {
//         method: "POST",
//         body: JSON.stringify(payload),
//       });
//     }

//     if (!response.ok) {
//       const errorData = await response.json().catch(() => ({}));
//       throw new Error(
//         errorData.message || `HTTP error! status: ${response.status}`,
//       );
//     }

//     const result = await response.json();
//     return {
//       success: true,
//       data: result.data,
//       message: "Denuncia guardada exitosamente",
//     };
//   } catch (error) {
//     console.error("Error al guardar denuncia:", error);
//     return {
//       success: false,
//       error:
//         error instanceof Error
//           ? error.message
//           : "Error desconocido al guardar denuncia",
//     };
//   }
// }

export async function saveDenuncia(
  data: any,
  procesoId: number | null,
  denunciaId: number | null,
): Promise<ApiResponse<Denuncia>> {
  try {
    let currentProcesoId = procesoId;

    if (!currentProcesoId) {
      if (!data.numeroExpediente) {
        throw new Error(
          "Debe generar un número de expediente antes de guardar",
        );
      }
      const procesoResult = await createProcesoInfraccional(
        data.numeroExpediente,
      );
      if (!procesoResult.success || !procesoResult.data) {
        throw new Error(procesoResult.error || "No se pudo crear el proceso");
      }
      currentProcesoId = procesoResult.data.id;
    }

    const payload = {
      procesoInfraccionalId: currentProcesoId,
      numeroExpediente: data.numeroExpediente || "0",
      tipoDenunciaId: parseInt(data.tipoDenunciaId),
      numeroAdc: data.numeroAdc || null,
      numeroFiscalizacion: data.numeroFiscalizacion || null,
      nombreInspector: data.nombreInspector || null,
      oficina: data.oficina || null,
      fechaDenuncia: data.fechaDenuncia,
      coordenadasLugarControlado: data.coordenadasLugarControlado || null,
      coordenadasEstablecimiento: (
        data.coordenadasEstablecimiento || []
      ).toString(),
      fechaAudiencia: data.fechaAudiencia || null,
      activo: data.activo ?? true,
    };

    let response;

    if (denunciaId) {
      response = await apiClient("/api/v1/denuncias/" + denunciaId, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
    } else {
      response = await apiClient("/api/v1/denuncias", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    const result = await response.json();
    return {
      success: true,
      data: result.data,
      message: "Denuncia guardada exitosamente",
    };
  } catch (error) {
    console.error("Error al guardar denuncia:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Error desconocido al guardar denuncia",
    };
  }
}

// export async function saveDenunciado(
//   data: DenunciadoFormData,
//   procesoId: number | null,
//   numeroExpediente: number | null,
//   denunciadoId: number | null,
// ): Promise<ApiResponse<Denunciado>> {
//   try {
//     let currentProcesoId = procesoId;
//     if (!currentProcesoId) {
//       if (!numeroExpediente) {
//         throw new Error(
//           "Debe generar un número de expediente antes de guardar",
//         );
//       }
//       const procesoResult = await createProcesoInfraccional(numeroExpediente);
//       if (!procesoResult.success || !procesoResult.data) {
//         throw new Error(procesoResult.error || "No se pudo crear el proceso");
//       }
//       currentProcesoId = procesoResult.data.id;
//     }

//     const payload = {
//       procesoInfraccionalId: currentProcesoId,
//       tipoIdentificacionId: parseInt(data.tipoIdentificacionId),
//       identificacion: data.identificacion,
//       tipoPersonaId: parseInt(data.tipoPersonaId),
//       nombre: data.nombre,
//       primerApellido: data.primerApellido || null,
//       segundoApellido: data.segundoApellido || null,
//       domicilio: data.domicilio || null,
//       telefono: data.telefono || null,
//       region: data.region || null,
//       comuna: data.comuna || null,
//       correo: data.correo || null,
//       nacionalidadId: data.nacionalidadId
//         ? parseInt(data.nacionalidadId)
//         : null,
//       representanteLegal: data.representanteLegal || null,
//       rutRepresentanteLegal: data.rutRepresentanteLegal || null,
//       activo: data.activo ?? true,
//     };

//     let response;

//     if (denunciadoId) {
//       response = await apiClient(`/api/v1/denunciados/${denunciadoId}`, {
//         method: "PUT",
//         body: JSON.stringify(payload),
//       });
//     } else {
//       response = await apiClient("/api/v1/denunciados", {
//         method: "POST",
//         body: JSON.stringify(payload),
//       });
//     }

//     if (!response.ok) {
//       const errorData = await response.json().catch(() => {});
//       throw new Error(
//         errorData.message || `HTTP error! status: ${response.status}`,
//       );
//     }

//     const result = await response.json();
//     return {
//       success: true,
//       data: result.data,
//       message: "Denunciado guardado exitosamente",
//     };
//   } catch (error) {
//     console.error("Error al guardar denunciado:", error);
//     return {
//       success: false,
//       error:
//         error instanceof Error
//           ? error.message
//           : "Error desconocido al guardar denunciado",
//     };
//   }
// }

export async function saveDenunciado(
  data: any,
  procesoId: number | null,
  numeroExpediente: number | null,
  denunciadoId: number | null,
): Promise<ApiResponse<Denunciado>> {
  try {
    let currentProcesoId = procesoId;
    if (!currentProcesoId) {
      if (!numeroExpediente) {
        throw new Error(
          "Debe generar un número de expediente antes de guardar",
        );
      }
      const procesoResult = await createProcesoInfraccional(numeroExpediente);
      if (!procesoResult.success || !procesoResult.data) {
        throw new Error(procesoResult.error || "No se pudo crear el proceso");
      }
      currentProcesoId = procesoResult.data.id;
    }

    const payload = {
      procesoInfraccionalId: currentProcesoId,
      tipoIdentificacionId: parseInt(data.tipoIdentificacionId),
      identificacion: data.identificacion,
      tipoPersonaId: parseInt(data.tipoPersonaId),
      nombre: data.nombre,
      primerApellido: data.primerApellido || null,
      segundoApellido: data.segundoApellido || null,
      domicilio: data.domicilio || null,
      telefono: data.telefono || null,
      region: data.region || null,
      comuna: data.comuna || null,
      correo: data.correo || null,
      nacionalidadId: data.nacionalidadId
        ? parseInt(data.nacionalidadId)
        : null,
      representanteLegal: data.representanteLegal || null,
      rutRepresentanteLegal: data.rutRepresentanteLegal || null,
      activo: data.activo ?? true,
    };

    let response;

    if (denunciadoId) {
      response = await apiClient(`/api/v1/denunciados/${denunciadoId}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
    } else {
      response = await apiClient("/api/v1/denunciados", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => {});
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`,
      );
    }

    const result = await response.json();
    return {
      success: true,
      data: result.data,
      message: "Denunciado guardado exitosamente",
    };
  } catch (error) {
    console.error("Error al guardar denunciado:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Error desconocido al guardar denunciado",
    };
  }
}

export async function getProcesoInfraccional(
  id: number,
): Promise<ApiResponse<ProcesoInfraccional>> {
  try {
    const response = await apiClient(`/api/v1/procesos-infraccionales/${id}`, {
      method: "GET",
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return {
      success: true,
      data: result.data,
    };
  } catch (error) {
    console.error("Error al obtener proceso infraccional:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Error desconocido",
    };
  }
}

interface ProcesoCompleto {
  proceso: ProcesoInfraccional;
  denuncia: Denuncia | null;
  denunciado: Denunciado | null;
}

export async function loadProceso(
  procesoId: number,
): Promise<ApiResponse<ProcesoCompleto>> {
  try {
    const procesoResponse = await apiClient(
      `/api/v1/procesos-infraccionales/${procesoId}`,
      {
        method: "GET",
      },
    );

    if (!procesoResponse.ok) {
      throw new Error(`HTTP error! status: ${procesoResponse.status}`);
    }

    const procesoResult = await procesoResponse.json();
    const proceso = procesoResult.data;

    let denuncia: Denuncia | null = null;
    let denunciado: Denunciado | null = null;

    try {
      const denunciaResponse = await apiClient(
        `/api/v1/denuncias?procesoInfraccionalId=${procesoId}`,
        {
          method: "GET",
        },
      );

      if (denunciaResponse.ok) {
        const denunciaResult = await denunciaResponse.json();
        if (denunciaResult.data && denunciaResult.data.length > 0) {
          denuncia = denunciaResult.data[0];
        }
      }
    } catch (error) {
      console.warn("No se pudo cargar la denuncia:", error);
    }

    try {
      const denunciadoResponse = await apiClient(
        `/api/v1/denunciados?procesoInfraccionalId=${procesoId}`,
        {
          method: "GET",
        },
      );

      if (denunciadoResponse.ok) {
        const denunciadoResult = await denunciadoResponse.json();
        if (denunciadoResult.data && denunciadoResult.data.length > 0) {
          denunciado = denunciadoResult.data[0];
        }
      }
    } catch (error) {
      console.warn("No se pudo cargar el denunciado:", error);
    }

    return {
      success: true,
      data: {
        proceso,
        denuncia,
        denunciado,
      },
      message: "Proceso cargado exitosamente",
    };
  } catch (error) {
    console.error("Error al cargar proceso completo:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Error desconocido al cargar proceso",
    };
  }
}
