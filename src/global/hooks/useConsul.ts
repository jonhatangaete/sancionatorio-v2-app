// hooks/useConsul.ts
'use client';

import { useEffect, useState } from 'react';
import { initializeConsulOnce, isConsulInitialized } from '@/global/lib/consulInit';

export function useConsul() {
  const [status, setStatus] = useState({
    isReady: false,
    isLoading: true,
    error: null as Error | null
  });

  useEffect(() => {
    const initConsul = async () => {
      try {
        // Primero verificar si ya está inicializado
        const alreadyInitialized = await isConsulInitialized();
        
        if (alreadyInitialized) {
          setStatus({ isReady: true, isLoading: false, error: null });
          return;
        }

        // Si no, inicializar
        await initializeConsulOnce();
        setStatus({ isReady: true, isLoading: false, error: null });
        
      } catch (error) {
        setStatus({ 
          isReady: false, 
          isLoading: false, 
          error: error as Error 
        });
      }
    };

    initConsul();
  }, []);

  return status;
}