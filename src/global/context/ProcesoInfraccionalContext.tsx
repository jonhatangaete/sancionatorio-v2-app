"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { DenunciaFormData } from "@/global/interfaces/denuncia_form_data";
import { DenunciadoFormData } from "@/global/interfaces/denunciado_form_data";

type SaveStatus = "idle" | "saving" | "saved" | "error";

interface ProcesoInfraccionalContextType {
  procesoId: number | null;
  denunciaId: number | null;
  denunciadoId: number | null;

  denunciaStatus: SaveStatus;
  denunciadoStatus: SaveStatus;
  retencionesStatus: SaveStatus;

  numeroExpediente: number | null;
  setNumeroExpediente: (numeroExpediente: number | null) => void;

  denunciaData: DenunciaFormData | null;
  denunciadoData: DenunciadoFormData | null;

  setProcesoId: (id: number | null) => void;
  setDenunciaId: (id: number | null) => void;
  setDenunciadoId: (id: number | null) => void;

  setDenunciaStatus: (status: SaveStatus) => void;
  setDenunciadoStatus: (status: SaveStatus) => void;
  setRetencionesStatus: (status: SaveStatus) => void;

  setDenunciaData: (data: DenunciaFormData | null) => void;
  setDenunciadoData: (data: DenunciadoFormData | null) => void;

  resetProceso: () => void;
  cleanupProceso: () => Promise<void>;

  loadProcesoFromSession: () => Promise<void>;
  persistProcesoToSession: () => void;
}

const ProcesoInfraccionalContext = createContext<
  ProcesoInfraccionalContextType | undefined
>(undefined);

const SESSION_KEY = "proceso_infraccional_state";

interface ProcesoInfraccionalProviderProps {
  children: ReactNode;
}

export function ProcesoInfraccionalProvider({
  children,
}: ProcesoInfraccionalProviderProps) {
  const [procesoId, setProcesoIdState] = useState<number | null>(null);
  const [denunciaId, setDenunciaIdState] = useState<number | null>(null);
  const [denunciadoId, setDenunciadoIdState] = useState<number | null>(null);

  const [denunciaStatus, setDenunciaStatus] = useState<SaveStatus>("idle");
  const [denunciadoStatus, setDenunciadoStatus] = useState<SaveStatus>("idle");
  const [retencionesStatus, setRetencionesStatus] =
    useState<SaveStatus>("idle");

  const [numeroExpediente, setNumeroExpedienteState] = useState<number | null>(
    null,
  );

  const [denunciaData, setDenunciaData] = useState<DenunciaFormData | null>(
    null,
  );
  const [denunciadoData, setDenunciadoData] =
    useState<DenunciadoFormData | null>(null);

  const setProcesoId = useCallback((id: number | null) => {
    setProcesoIdState(id);
  }, []);

  const setDenunciaId = useCallback((id: number | null) => {
    setDenunciaIdState(id);
  }, []);

  const setDenunciadoId = useCallback((id: number | null) => {
    setDenunciadoIdState(id);
  }, []);

  const setNumeroExpediente = useCallback((numero: number | null) => {
    setNumeroExpedienteState(numero); // Función para actualizar la variable
  }, []);

  const resetProceso = useCallback(() => {
    setProcesoIdState(null);
    setDenunciaIdState(null);
    setDenunciadoIdState(null);
    setDenunciaStatus("idle");
    setDenunciadoStatus("idle");
    setRetencionesStatus("idle");
    setDenunciaData(null);
    setDenunciadoData(null);
    setNumeroExpedienteState(null);

    if (typeof window !== "undefined") {
      sessionStorage.removeItem(SESSION_KEY);
    }
  }, []);

  const cleanupProceso = useCallback(async () => {
    // Solo resetear el proceso, el desbloqueo se maneja en el componente
    resetProceso();
  }, [resetProceso]);

  const persistProcesoToSession = useCallback(() => {
    if (typeof window !== "undefined") {
      const state = {
        procesoId,
        denunciaId,
        denunciadoId,
        denunciaStatus,
        denunciadoStatus,
        retencionesStatus,
        numeroExpediente,
      };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(state));
    }
  }, [
    procesoId,
    denunciaId,
    denunciadoId,
    denunciaStatus,
    denunciadoStatus,
    retencionesStatus,
    numeroExpediente,
  ]);

  const loadProcesoFromSession = useCallback(async () => {
    if (typeof window !== "undefined") {
      const stored = sessionStorage.getItem(SESSION_KEY);
      if (stored) {
        try {
          const state = JSON.parse(stored);
          setProcesoIdState(state.procesoId);
          setDenunciaIdState(state.denunciaId);
          setDenunciadoIdState(state.denunciadoId);
          setDenunciaStatus(state.denunciaStatus || "idle");
          setDenunciadoStatus(state.denunciadoStatus || "idle");
          setRetencionesStatus(state.retencionesStatus || "idle");
          setNumeroExpedienteState(state.numeroExpediente || null);

          // La carga de datos desde el backend se hará bajo demanda, no aquí
          // Esto evita problemas con Server Actions en componentes cliente
        } catch (error) {
          throw new Error("Error al cargar el estado del proceso desde sesión");
        }
      }
    }
  }, []);

  const value: ProcesoInfraccionalContextType = {
    procesoId,
    denunciaId,
    denunciadoId,
    denunciaStatus,
    denunciadoStatus,
    retencionesStatus,
    denunciaData,
    denunciadoData,
    numeroExpediente,
    setNumeroExpediente,
    setProcesoId,
    setDenunciaId,
    setDenunciadoId,
    setDenunciaStatus,
    setDenunciadoStatus,
    setRetencionesStatus,
    setDenunciaData,
    setDenunciadoData,
    resetProceso,
    cleanupProceso,
    loadProcesoFromSession,
    persistProcesoToSession,
  };

  return (
    <ProcesoInfraccionalContext.Provider value={value}>
      {children}
    </ProcesoInfraccionalContext.Provider>
  );
}

export function useProcesoInfraccional() {
  const context = useContext(ProcesoInfraccionalContext);
  if (context === undefined) {
    throw new Error(
      "useProcesoInfraccional debe ser usado en proveedor de contexto de ProcesoInfraccional, por favor por favor verifique que el componente que lo usa esta dentro de un ProcesoInfraccionalProvider",
    );
  }
  return context;
}
