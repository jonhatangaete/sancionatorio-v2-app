// src/stores/denunciaFormStore.ts

type Observer = (
  value: Record<string, any>,
  errors: Record<string, any>,
) => void;

class DenunciaFormStore {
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
      numeroExpediente: (value) => {
        if (!value) return "El número de expediente es obligatorio";
        if (value.length < 4)
          return "El número de expediente debe tener al menos 3 caracteres";
        if (value.length > 9)
          return "El número de expediente no puede tener más de 9 caracteres";
        if (!/^\d+$/.test(value))
          return "El número de expediente solo puede contener números";
        return null;
      },
      tipoDenunciaId: (value) => {
        if (!value || value === "") return "El tipo de denuncia es obligatorio";
        return null;
      },
      fechaDenuncia: (value) =>
        value ? null : "La fecha de denuncia es obligatoria",
      numeroAdc: (value) => {
        if (!value) return "El número ADC/Denuncia es obligatorio";
        if (!/^\d+$/.test(value))
          return "El número ADC/Denuncia solo puede contener números";
        if (value.length < 3)
          return "El número ADC/Denuncia debe tener al menos 3 caracteres";

        return null;
      },
      nombreInspector: (value) =>
        value ? null : "El nombre del inspector es obligatorio",
      numeroFiscalizacion: (value) => {
        if (value !== "") {
          if (!/^\d+$/.test(value))
            return "El número de fiscalización solo puede contener números";
          if (value.length > 15)
            return "El número de fiscalización no puede tener más de 15 caracteres";
        }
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

export const denunciaFormStore = new DenunciaFormStore();
