
"use client";

import { useState, useEffect } from "react";
import { DataTable, Column } from "@/global/components/ui/DataTables";
import { Button } from "@/global/components/ui/Button";
import { Input } from "@/global/components/ui/Input";
import { Badge } from "@/global/components/ui/Badge";
import { Card } from "@/global/components/ui/Card";
import { Alert } from "@/global/components/ui/Alert";
import { FileDown, FileText, Search, Loader2, RefreshCw } from "lucide-react";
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
    null
  );

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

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
      setTotalItems(response.data.meta.total);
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
    formato: "pdf" | "docx"
  ) => {
    try {
      setDownloadingId(plantillaId);
      setDownloadFormat(formato);
      await downloadPlantilla(plantillaId, formato);
    } catch (err: any) {
      console.error("Error al descargar plantilla:", err);
      setError(err.message || `Error al descargar la plantilla en ${formato.toUpperCase()}`);
    } finally {
      setDownloadingId(null);
      setDownloadFormat(null);
    }
  };

  // Definir columnas de la tabla
  const columns: Column<Plantilla>[] = [
    {
      key: "id",
      header: "ID",
      sortable: true,
      priority: 3,
      cell: (plantilla) => <span className="font-mono">{plantilla.id}</span>,
    },
    {
      key: "codigo",
      header: "Código",
      sortable: true,
      alwaysShow: true,
      priority: 1,
      cell: (plantilla) => (
        <Badge variant="outline" className="font-mono">
          {plantilla.codigo}
        </Badge>
      ),
    },
    {
      key: "nombre",
      header: "Nombre",
      sortable: true,
      alwaysShow: true,
      priority: 2,
      cell: (plantilla) => (
        <span className="font-medium">{plantilla.nombre}</span>
      ),
    },
    {
      key: "activo",
      header: "Estado",
      sortable: true,
      priority: 4,
      cell: (plantilla) => (
        <Badge variant={plantilla.activo ? "default" : "secondary"}>
          {plantilla.activo ? "Activo" : "Inactivo"}
        </Badge>
      ),
    },
    {
      key: "acciones",
      header: "Descargar",
      alwaysShow: true,
      priority: 0,
      cell: (plantilla) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleDownload(plantilla.id, "pdf")}
            disabled={
              downloadingId === plantilla.id && downloadFormat === "pdf"
            }
            className="flex items-center gap-1"
          >
            {downloadingId === plantilla.id && downloadFormat === "pdf" ? (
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
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleDownload(plantilla.id, "docx")}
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
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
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

        <DataTable
          columns={columns}
          data={plantillas}
          loading={loading}
          pageSize={pageSize}
          currentPage={currentPage}
          totalItems={totalItems}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          searchable={false}
        />
      </div>
    </div>
  );
}
