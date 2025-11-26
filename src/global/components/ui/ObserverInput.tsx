"use client";

import { InputHTMLAttributes, useEffect, useState } from "react";
import { Input } from "./Input";

import ErrorMessage from "./ErrorMessage";

interface Props extends InputHTMLAttributes<HTMLInputElement>{
  store: any;
  field: string;
  label: string;
  placeholder?: string;
  type?: string;
}

export function ObserverInput({ store, field, ...props }: Props) {
  const [value, setValue] = useState(store.getValue(field) ?? "");
  const [error, setError] = useState(store.getError(field) ?? "");

  useEffect(() => {
    const unsubscribe = store.subscribe((values: any, errors: any) => {
      setValue(values[field] ?? "");
      setError(errors[field] ?? "");
    });

    return () => unsubscribe();
  }, [store, field]);

  return (
    <>
      <Input
        {...props}
        value={value}
        onChange={(e) => store.setValue(field, e.target.value)}
      />
      {error && <ErrorMessage mensaje={store.getError(field)} />}
    </>
  );
}
