"use client";

import { useEffect, useState } from "react";
import { denunciaFormStore } from "./denunciaFormStore";

export function useDenunciaForm() {
  const [state, setState] = useState({
    values: denunciaFormStore.getValues(),
    errors: {},
  });

  useEffect(() => {
    const unsubscribe = denunciaFormStore.subscribe((values, errors) => {
      setState({ values, errors });
    });

    return unsubscribe;
  }, []);

  return {
    values: state.values,
    errors: state.errors,
    setValue: denunciaFormStore.setValue.bind(denunciaFormStore),
    validateAll: denunciaFormStore.validateAll.bind(denunciaFormStore),
  };
}
