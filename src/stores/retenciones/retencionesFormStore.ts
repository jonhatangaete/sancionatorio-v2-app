// src/stores/retencionesFormStore.ts

type Observer = (
  value: Record<string, any>,
  errors: Record<string, any>,
) => void;

class RetencionesFormStore {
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
    const validators: Record<string, (value: any) => string | null> = {};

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

export const retencionesFormStore = new RetencionesFormStore();
