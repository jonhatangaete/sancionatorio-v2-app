"use client";

import { useState } from "react";
import { Dialog } from "@/global/components/ui/Dialog";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/global/components/ui/Table";
import { Button } from "@/global/components/ui/Button";
import { ExpedienteDenunciado } from "@/global/interfaces/expediente_denunciado";

interface DenunciasDenunciadoProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function DenunciasDenunciadoDialog({
  open,
  onClose,
  onSuccess,
}: DenunciasDenunciadoProps) {
  const [expedientes] = useState<ExpedienteDenunciado[]>([
    {
      id: "1",
      rolExpediente: "EXP-2024-001",
      numeroAdc: "ADC-001",
      fechaDenuncia: "2024-01-15",
      tipoProceso: "Infraccional",
      sentencia: "Aprobada",
      valorMulta: 5000000,
      valorPagado: 5000000,
      urlResolucion: "/resoluciones/exp-001.pdf",
    },
    {
      id: "2",
      rolExpediente: "EXP-2024-002",
      numeroAdc: "ADC-002",
      fechaDenuncia: "2024-02-20",
      tipoProceso: "Abreviado",
      sentencia: "Pendiente",
      valorMulta: 3000000,
      valorPagado: 0,
    },
  ]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-CL", {
      style: "currency",
      currency: "CLP",
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-CL");
  };

  const handleDownloadResolucion = (expediente: ExpedienteDenunciado) => {
    if (expediente.urlResolucion) {
      window.open(expediente.urlResolucion, "_blank");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="5xl">
      <div className="space-y-4">
        <div className="border-b pb-4">
          <h2 className="text-xl font-semibold">Denuncias del Denunciado</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Historial de expedientes asociados al denunciado
          </p>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rol Expediente</TableHead>
                <TableHead>N° ADC</TableHead>
                <TableHead>Fecha Denuncia</TableHead>
                <TableHead>Tipo Proceso</TableHead>
                <TableHead>Sentencia</TableHead>
                <TableHead className="text-right">Valor Multa</TableHead>
                <TableHead className="text-right">Valor Pagado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expedientes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    No hay expedientes registrados
                  </TableCell>
                </TableRow>
              ) : (
                expedientes.map((expediente) => (
                  <TableRow key={expediente.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{expediente.rolExpediente}</span>
                        {expediente.urlResolucion && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownloadResolucion(expediente)}
                            className="h-6 px-2 text-xs"
                          >
                            Descargar
                          </Button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{expediente.numeroAdc}</TableCell>
                    <TableCell>{formatDate(expediente.fechaDenuncia)}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                          expediente.tipoProceso === "Infraccional"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-purple-100 text-purple-700"
                        }`}
                      >
                        {expediente.tipoProceso}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                          expediente.sentencia === "Aprobada"
                            ? "bg-green-100 text-green-700"
                            : expediente.sentencia === "Rechazada"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {expediente.sentencia}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(expediente.valorMulta)}
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={
                          expediente.valorPagado >= expediente.valorMulta
                            ? "text-green-600 font-medium"
                            : "text-red-600"
                        }
                      >
                        {formatCurrency(expediente.valorPagado)}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
