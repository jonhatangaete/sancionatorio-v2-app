// src/stores/denunciadoFormStore.ts

import { validarRut } from "@/utils/rut";

type Observer = (
  value: Record<string, any>,
  errors: Record<string, any>,
) => void;

class DenunciadoFormStore {
  private values: Record<string, any> = {};
  private errors: Record<string, any> = {};
  private observers: Set<Observer> = new Set();

  initialize(initialValues: Record<string, any>) {
    this.values = { ...initialValues };
    this.notify();
  }

  subscribe(observer: Observer) {
    this.observers.add(observer);
    observer(this.values, this.errors);

    return () => {
      this.observers.delete(observer);
    };
  }

  private notify() {
    this.observers.forEach((observer) => observer(this.values, this.errors));
  }

  setValue(key: string, value: any) {
    this.values[key] = value;

    this.validateField(key, value);

    this.notify();
  }

  getValue(field: string) {
    return this.values[field];
  }

  getValues() {
    return this.values;
  }

  setError(key: string, error: string) {
    this.errors[key] = error;
    this.notify();
  }

  getError(field: string) {
    return this.errors[field];
  }

  validateField(field: string, value: any) {
    const validators: Record<string, (value: any) => string | null> = {
      tipoIdentificacionId: (value) => {
        if (!value || value === "")
          return "El tipo de identificación es obligatorio";
        if (!/^\d+$/.test(value))
          return "El tipo de identificación debe ser un número válido";
        return null;
      },
      tipoIdentificacionExtranjeraId: (value) => {
        if (
          this.values["tipoIdentificacionId"] === "2" &&
          (!value || value === "")
        ) {
          return "El tipo de identificación extranjera es obligatorio";
        }
        return null;
      },
      identificacion: (value) => {
        if (!value) return "La identificación es obligatoria";
        if (value.length > 15)
          return "La identificación no puede exceder los 15 caracteres";
        if (this.values["tipoIdentificacionId"] === "1") {
          if (!/^\d{7,8}-[0-9kK]$/.test(value))
            return "El RUT debe tener el formato 12345678-9 o 1234567-8";
          if (!validarRut(value)) return "El RUT ingresado no es válido";
          return null;
        }
        return null;
      },
      tipoPersonaId: (value) => {
        if (!value || value === "") return "El tipo de persona es obligatorio";
        if (!/^\d+$/.test(value))
          return "El tipo de persona debe ser un número válido";
        return null;
      },
      nombre: (value) => {
        if (!value || value.trim() === "") return "El nombre es obligatorio";
        if (value.length > 100)
          return "El nombre o razón socual no puede exceder los 100 caracteres";
        return null;
      },
      primerApellido: (value) => {
        if (
          this.values["tipoPersonaId"] === "1" &&
          (!value || value.trim() === "")
        ) {
          if (value && value.length > 50)
            return "El primer apellido no puede exceder los 50 caracteres";
        }
        return null;
      },
      segundoApellido: (value) => {
        if (
          this.values["tipoPersonaId"] === "1" &&
          value &&
          value.length > 50
        ) {
          return "El segundo apellido no puede exceder los 50 caracteres";
        }
        return null;
      },
      rutRepresentanteLegal: (value) => {
        if (
          this.values["tipoPersonaId"] === "2" &&
          (!value || value.trim() === "")
        ) {
          return "El RUT del representante legal es obligatorio";
        }
        if (
          this.values["tipoPersonaId"] === "2" &&
          !/^\d{7,8}-[0-9kK]$/.test(value)
        ) {
          return "El RUT debe tener el formato 12345678-9 o 1234567-8";
        }
        if (this.values["tipoPersonaId"] === "2" && !validarRut(value)) {
          return "El RUT ingresado no es válido";
        }
        return null;
      },
      representanteLegal: (value) => {
        if (
          this.values["tipoPersonaId"] === "2" &&
          (!value || value.trim() === "")
        ) {
          return "El nombre del representante legal es obligatorio";
        }
        return null;
      },
      domicilio: (value) => {
        if (!value || value.trim() === "") return "El domicilio es obligatorio";
        if (value.length > 150)
          return "El domicilio no puede exceder los 150 caracteres";
        return null;
      },
      region: (value) => {
        if (!value || value === "") return "La región es obligatoria";
        return null;
      },
      comuna: (value) => {
        if (!value || value === "") return "La comuna es obligatoria";
        return null;
      },
      telefono: (value) => {
        if (value && !/^\d{9}$/.test(value))
          return "El teléfono debe tener 9 dígitos";
        return null;
      },
      correo: (value) => {
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          return "El correo electrónico no es válido";
        return null;
      },
      nacionalidadId: (value) => {
        if (!value || value === "") return "La nacionalidad es obligatoria";
        return null;
      },
      ambito: (value) => {
        if (!value || value === "") return "El ámbito es obligatorio";
        return null;
      },
      materia: (value) => {
        if (!value || value === "") return "La materia es obligatoria";
        return null;
      },
      submateria: (value) => {
        if (!value || value === "") return "La submateria es obligatoria";
        return null;
      },
    };

    if (validators[field]) {
      this.errors[field] = validators[field](value);
    } else {
      this.errors[field] = null;
    }
  }

  validateAll() {
    for (const field in this.values) {
      this.validateField(field, this.values[field]);
    }
    this.notify();
    return this.errors;
  }
}

export const denunciadoFormStore = new DenunciadoFormStore();
