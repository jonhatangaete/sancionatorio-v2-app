"use client";

import { useState, useEffect } from "react";
import { Button } from "@/global/components/ui/Button";
import { Input } from "@/global/components/ui/Input";
import { Badge } from "@/global/components/ui/Badge";
import { Alert } from "@/global/components/ui/Alert";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/global/components/ui/Table";
import {
  FileDown,
  FileText,
  Search,
  Loader2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  getPlantillas,
  downloadPlantilla,
  Plantilla,
  PlantillasFilters,
} from "../../actions/plantillas";

export function PlantillasPageClient() {
  const [plantillas, setPlantillas] = useState<Plantilla[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [downloadFormat, setDownloadFormat] = useState<"pdf" | "docx" | null>(
    null,
  );

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPlantillas, setTotalPlantillas] = useState(0);

  // Cargar plantillas
  const fetchPlantillas = async (filters?: PlantillasFilters) => {
    try {
      setLoading(true);
      setError(null);

      const response = await getPlantillas({
        page: currentPage,
        limit: pageSize,
        nombre: searchQuery || undefined,
        activo: true,
        ...filters,
      });

      setPlantillas(response.data.data);
      setTotalPlantillas(response.data.meta.total);
      setTotalPages(response.data.meta.totalPages);
    } catch (err: any) {
      console.error("Error al cargar plantillas:", err);
      setError(err.message || "Error al cargar las plantillas");
      setPlantillas([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlantillas();
  }, [currentPage, pageSize]);

  // Manejar búsqueda
  const handleSearch = () => {
    setCurrentPage(1);
    fetchPlantillas();
  };

  // Manejar descarga de plantilla
  const handleDownload = async (
    plantillaId: number,
    plantillaNombre: string,
    formato: "pdf" | "docx"
  ) => {
    try {
      setDownloadingId(plantillaId);
      setDownloadFormat(formato);
      await downloadPlantilla(plantillaId, plantillaNombre, formato);
    } catch (err: any) {
      console.error("Error al descargar plantilla:", err);
      setError(
        err.message ||
          `Error al descargar la plantilla en ${formato.toUpperCase()}`,
      );
    } finally {
      setDownloadingId(null);
      setDownloadFormat(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">
            Plantillas
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Gestiona las plantillas de documentos del sistema
          </p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <p>{error}</p>
        </Alert>
      )}

      {/* Filtros */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-2">
            Buscar por nombre
          </label>
          <Input
            placeholder="Buscar por nombre..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
          />
        </div>

        <div className="md:col-span-2 flex items-end gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setSearchQuery("");
              setCurrentPage(1);
              fetchPlantillas();
            }}
            disabled={loading}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Limpiar filtros
          </Button>
          <Button onClick={handleSearch} disabled={loading}>
            <Search className="h-4 w-4 mr-2" />
            Buscar
          </Button>
        </div>
      </div>

      {/* Tabla */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Código</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Descargar</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && plantillas.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-2">Cargando plantillas...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : plantillas.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  No se encontraron plantillas
                </TableCell>
              </TableRow>
            ) : (
              plantillas.map((plantilla) => (
                <TableRow key={plantilla.id}>
                  <TableCell>
                    <span className="font-mono">{plantilla.id}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono">
                      {plantilla.codigo}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">
                    {plantilla.nombre}
                  </TableCell>
                  <TableCell>
                    <Badge variant={plantilla.activo ? "default" : "secondary"}>
                      {plantilla.activo ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDownload(plantilla.id, plantilla.nombre, "pdf")}
                        disabled={
                          downloadingId === plantilla.id &&
                          downloadFormat === "pdf"
                        }
                        className="flex items-center gap-1"
                      >
                        {downloadingId === plantilla.id &&
                        downloadFormat === "pdf" ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span className="hidden sm:inline">PDF...</span>
                          </>
                        ) : (
                          <>
                            <FileDown className="h-4 w-4" />
                            <span className="hidden sm:inline">PDF</span>
                          </>
                        )}
                      </Button>
                      {/* Solo mostrar botón Word si el código NO es AU */}
                      {plantilla.codigo !== "AU" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDownload(plantilla.id, plantilla.nombre, "docx")}
                          disabled={
                            downloadingId === plantilla.id && downloadFormat === "docx"
                          }
                          className="flex items-center gap-1"
                        >
                          {downloadingId === plantilla.id && downloadFormat === "docx" ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span className="hidden sm:inline">Word...</span>
                            </>
                          ) : (
                            <>
                              <FileText className="h-4 w-4" />
                              <span className="hidden sm:inline">Word</span>
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-muted-foreground text-center sm:text-left">
            Mostrando {(currentPage - 1) * pageSize + 1} a{" "}
            {Math.min(currentPage * pageSize, totalPlantillas)} de{" "}
            {totalPlantillas} plantillas
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-2 sm:px-3"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline ml-1">Anterior</span>
            </Button>
            <span className="text-xs sm:text-sm whitespace-nowrap px-2">
              Página {currentPage} de {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-2 sm:px-3"
            >
              <span className="hidden sm:inline mr-1">Siguiente</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
