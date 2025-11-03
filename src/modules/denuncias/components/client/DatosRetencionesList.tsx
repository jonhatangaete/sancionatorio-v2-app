"use client";

import { Button } from "@/global/components/ui";
import { DatosRetencionesForm } from "./DatosRetencionesForm";
import { useState } from "react";

export function DatosRetencionesList() {
  const [isDatosRetencionesFormOpen, setIsDatosRetencionesFormOpen] =
    useState(false);
  const handleOpenDatosRetencionesForm = () => {
    setIsDatosRetencionesFormOpen(true);
  };

  return (
    <>
      <h1>Listado de retenciones</h1>
      <Button onClick={handleOpenDatosRetencionesForm}>
        Agregar retenci&oacute;n
      </Button>
      <DatosRetencionesForm
        open={isDatosRetencionesFormOpen}
        onClose={() => setIsDatosRetencionesFormOpen(false)}
        onSuccess={() => setIsDatosRetencionesFormOpen(false)}
      />
    </>
  );
}
