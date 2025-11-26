"use client";

import { Select } from "@/global/components/ui/Select";
import { SelectHTMLAttributes, useEffect, useState } from "react";
import ErrorMessage from "./ErrorMessage";

interface SelectObserverProps extends SelectHTMLAttributes<HTMLSelectElement> {
  store: any;
  field: string;
  label: string;
  placeholder?: string;
  type?: string;
  onValueChange?: (value: string) => void;
  options?: { value: string; label: string }[];
  className?: string;
}

export function ObserverSelect({
  store,
  field,
  onValueChange,
  className,
  ...props
}: SelectObserverProps) {
  const [value, setValue] = useState(store.getValue(field) ?? "");
  const [error, setError] = useState(store.getError(field) ?? "");

  useEffect(() => {
    const unsubscribe = store.subscribe((values: any, errors: any) => {
      setValue(values[field] ?? "");
      setError(errors[field] ?? "");
    });

    return () => unsubscribe();
  }, [store, field]);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newValue = e.target.value;

    store.setValue(field, newValue);

    onValueChange?.(newValue);
  };

  return (
    <>
      <Select
        value={value}
        onChange={handleChange}
        className={className}
        {...props}
      >
        {props.children}
      </Select>
      {error && <ErrorMessage mensaje={store.getError(field)} />}
    </>
  );
}
