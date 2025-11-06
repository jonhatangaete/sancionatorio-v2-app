"use client";

import { Button } from "@/global/components/ui";
import { DatosRetencionesForm } from "./DatosRetencionesForm";
import { useState } from "react";
import { RetencionFormData } from "@/global/interfaces/retencion_form_data";

interface DatosRetencionesListProps {
  retenciones: RetencionFormData[];
  onAdd: (retencion: RetencionFormData) => void;
  onUpdate: (index: number, retencion: RetencionFormData) => void;
  onDelete: (index: number) => void;
}

export function DatosRetencionesList({
  retenciones,
  onAdd,
  onUpdate,
  onDelete,
}: DatosRetencionesListProps) {
  const [isDatosRetencionesFormOpen, setIsDatosRetencionesFormOpen] =
    useState(false);
  
  const handleOpenDatosRetencionesForm = () => {
    setIsDatosRetencionesFormOpen(true);
  };

  const handleAddRetencion = (retencion: RetencionFormData) => {
    onAdd(retencion);
    setIsDatosRetencionesFormOpen(false);
  };

  return (
    <div className="w-full">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold">3.- Retenciones</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Listado de productos retenidos ({retenciones.length})
          </p>
        </div>
        <Button onClick={handleOpenDatosRetencionesForm}>
          Agregar Retención
        </Button>
      </div>

      {retenciones.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No hay retenciones registradas. Haga clic en "Agregar Retención" para comenzar.
        </div>
      ) : (
        <div className="space-y-4">
          {retenciones.map((retencion, index) => (
            <div
              key={index}
              className="border rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Especie / Producto</p>
                  <p className="font-medium">{retencion.especieProducto}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Nombre Común</p>
                  <p className="font-medium">{retencion.nombreComun}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Cantidad</p>
                  <p className="font-medium">
                    {retencion.cantidad} {retencion.unidadMedida}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ámbito</p>
                  <p className="font-medium capitalize">{retencion.ambito.replace('_', ' ')}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Atributo</p>
                  <p className="font-medium capitalize">{retencion.atributo.replace('_', ' ')}</p>
                </div>
                <div className="flex items-end justify-end gap-2">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onDelete(index)}
                  >
                    Eliminar
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <DatosRetencionesForm
        open={isDatosRetencionesFormOpen}
        onClose={() => setIsDatosRetencionesFormOpen(false)}
        onSuccess={handleAddRetencion}
      />
    </div>
  );
}
