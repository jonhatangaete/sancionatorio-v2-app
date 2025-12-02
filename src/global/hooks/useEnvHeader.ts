// hooks/useEnvHeader.ts
"use client";

import { useState, useEffect } from "react";
import { getEnvHeader, type EnvHeader } from "@/global/services/consulActions";

export type UseEnvHeaderReturn = {
  data: EnvHeader | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};

export function useEnvHeader(env: string | null): UseEnvHeaderReturn {
  const [data, setData] = useState<EnvHeader | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEnvHeader = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getEnvHeader(env);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnvHeader();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchEnvHeader,
  };
}
