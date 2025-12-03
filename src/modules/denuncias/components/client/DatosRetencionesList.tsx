"use client";

import {
  Alert,
  AlertDescription,
  Button,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/global/components/ui";
import { DatosRetencionesForm } from "./DatosRetencionesForm";
import { useState } from "react";
import { RetencionFormData } from "@/global/interfaces/retencion_form_data";
import { Check, Edit, Trash } from "lucide-react";

interface DatosRetencionesListProps {
  retenciones: RetencionFormData[];
  onAdd: (retencion: RetencionFormData) => void;
  onUpdate: (index: number | null, retencion: RetencionFormData | null) => void;
  onDelete: (index: number) => void;
  retencionesStatus?: "idle" | "saving" | "saved" | "error";
}

export function DatosRetencionesList({
  retenciones,
  onAdd,
  onUpdate,
  onDelete,
  retencionesStatus = "idle",
}: DatosRetencionesListProps) {
  const [isDatosRetencionesFormOpen, setIsDatosRetencionesFormOpen] =
    useState(false);
  const [retencionToEdit, setRetencionToEdit] =
    useState<RetencionFormData | null>(null);
  const [indexRetencionToEdit, setIndexRetencionToEdit] = useState<number>(0);

  const handleOpenDatosRetencionesForm = () => {
    setIsDatosRetencionesFormOpen(true);
  };

  const handleAddRetencion = (retencion: RetencionFormData) => {
    onAdd(retencion);
    setIsDatosRetencionesFormOpen(false);
  };

  const handleUpdateRetencion = (
    retencion: RetencionFormData,
    index: number,
  ) => {
    setRetencionToEdit(retencion);
    setIndexRetencionToEdit(index);
    setIsDatosRetencionesFormOpen(true);
  };

  const handleSaveUpdate = (retencion: RetencionFormData) => {
    if (indexRetencionToEdit !== null) {
      onUpdate(indexRetencionToEdit, retencion);
      setIsDatosRetencionesFormOpen(false);
      setRetencionToEdit(null);
      setIndexRetencionToEdit(0);
    }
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

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ámbito</TableHead>
              <TableHead>Materia</TableHead>
              <TableHead>Especie/Producto</TableHead>
              <TableHead>Nombre Común</TableHead>
              <TableHead>Nombre Científico</TableHead>
              <TableHead>Atributo</TableHead>
              <TableHead>Cantidad</TableHead>
              <TableHead>Unidad Medida</TableHead>
              <TableHead>Destino/Observaciones</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {retenciones.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={10}
                  className="text-center py-8 text-muted-foreground"
                >
                  No hay retenciones registradas. Haga clic en "Agregar
                  Retención" para comenzar.
                </TableCell>
              </TableRow>
            ) : (
              retenciones.map((retencion, index) => (
                <TableRow key={index}>
                  <TableCell className="capitalize">
                    {retencion.ambito.replace(/_/g, " ")}
                  </TableCell>
                  <TableCell className="capitalize">
                    {retencion.materia.replace(/_/g, " ")}
                  </TableCell>
                  <TableCell>{retencion.especieProducto}</TableCell>
                  <TableCell>{retencion.nombreComun}</TableCell>
                  <TableCell>{retencion.nombreCientifico || "-"}</TableCell>
                  <TableCell className="capitalize">
                    {retencion.atributo.replace(/_/g, " ")}
                  </TableCell>
                  <TableCell>{retencion.cantidad}</TableCell>
                  <TableCell>{retencion.unidadMedida}</TableCell>
                  <TableCell>
                    <div
                      className="max-w-xs truncate"
                      title={retencion.destinoObservaciones}
                    >
                      {retencion.destinoObservaciones || "-"}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex">
                      <Button
                        className="bg-amber-500 hover:bg-amber-600 text-white"
                        size="sm"
                        onClick={() => handleUpdateRetencion(retencion, index)}
                      >
                        <Edit className="h-4 w-4" />
                        Modificar
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="border border-rounded text-white hover:bg-destructive hover:text-white"
                        onClick={() => onDelete(index)}
                      >
                        <Trash className="h-4 w-4" />
                        Eliminar
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {retencionesStatus === "saved" && (
        <Alert className="mt-4 bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800">
          <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
          <AlertDescription className="text-green-800 dark:text-green-200">
            Proceso guardado exitosamente
          </AlertDescription>
        </Alert>
      )}

      <DatosRetencionesForm
        open={isDatosRetencionesFormOpen}
        onClose={() => {
          setIsDatosRetencionesFormOpen(false);
          setRetencionToEdit(null);
          setIndexRetencionToEdit(0);
        }}
        onUpdate={handleSaveUpdate}
        onSuccess={handleAddRetencion}
        retencion={retencionToEdit}
        retencionIndex={indexRetencionToEdit}
        onFormReset={() => {
          setRetencionToEdit(null);
          setIndexRetencionToEdit(0);
        }}
      />
    </div>
  );
}
