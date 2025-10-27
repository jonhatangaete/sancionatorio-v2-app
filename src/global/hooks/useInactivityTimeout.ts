"use client";

import { useEffect, useRef, useCallback } from "react";

interface UseInactivityTimeoutOptions {
  timeout: number; // en milisegundos
  onTimeout: () => void;
  warningTimeout?: number; // timeout opcional para advertencia
  onWarning?: () => void; // callback opcional para advertencia
  onActivityAfterWarning?: () => void; // callback cuando hay actividad después de la advertencia
}

export function useInactivityTimeout({
  timeout,
  onTimeout,
  warningTimeout,
  onWarning,
  onActivityAfterWarning,
}: UseInactivityTimeoutOptions) {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const warningTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const warningShownRef = useRef<boolean>(false);

  const resetTimer = useCallback(() => {
    // Si la advertencia ya fue mostrada y hay actividad, llamar al callback
    if (warningShownRef.current && onActivityAfterWarning) {
      onActivityAfterWarning();
    }

    // Limpiar los timeouts anteriores
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (warningTimeoutRef.current) {
      clearTimeout(warningTimeoutRef.current);
    }

    // Resetear las referencias
    warningShownRef.current = false;

    // Crear timeout de advertencia si está configurado
    if (warningTimeout && onWarning) {
      warningTimeoutRef.current = setTimeout(() => {
        warningShownRef.current = true;
        onWarning();

        // Después de mostrar la advertencia, iniciar el timeout final
        timeoutRef.current = setTimeout(() => {
          onTimeout();
        }, timeout - warningTimeout);
      }, warningTimeout);
    } else {
      // Si no hay advertencia, crear timeout final directamente
      timeoutRef.current = setTimeout(() => {
        onTimeout();
      }, timeout);
    }
  }, [timeout, onTimeout, warningTimeout, onWarning, onActivityAfterWarning]);

  useEffect(() => {
    // Eventos que indican actividad del usuario
    const events = [
      "mousedown",
      "mousemove",
      "keypress",
      "scroll",
      "touchstart",
      "click",
    ];

    const eventHandlers = new Map<string, (e: Event) => void>();

    // Resetear el timer en cada evento de actividad
    events.forEach((event) => {
      const handler = () => resetTimer();
      eventHandlers.set(event, handler);
      document.addEventListener(event, handler);
    });

    resetTimer();

    // Cleanup
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (warningTimeoutRef.current) {
        clearTimeout(warningTimeoutRef.current);
      }
      events.forEach((event) => {
        const handler = eventHandlers.get(event);
        if (handler) {
          document.removeEventListener(event, handler);
        }
      });
    };
  }, [resetTimer]);
}
