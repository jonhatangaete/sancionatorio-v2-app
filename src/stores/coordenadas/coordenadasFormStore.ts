// src/stores/denunciaFormStore.ts

type Observer = (
  value: Record<string, any>,
  errors: Record<string, any>,
) => void;

class CoordenadasFormStore {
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
      longitud: (value) => {
        if (!value && value !== 0)
          return "La longitud es obligatoria";
        if (!/^-?\d+(\.\d+)?$/.test(value))
          return "La longitud debe ser un número válido";
        if (value < -180 || value > 180)
          return "La longitud debe estar entre -180 y 180";
        return null;
      },
      latitud: (value) => {
        if (!value && value !== 0) return "La latitud es obligatoria";
        if (!/^-?\d+(\.\d+)?$/.test(value))
          return "La latitud debe ser un número válido";
        if (value < -90 || value > 90)
          return "La latitud debe estar entre -90 y 90";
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

export const coordenadasFormStore = new CoordenadasFormStore();
