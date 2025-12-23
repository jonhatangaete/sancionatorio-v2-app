"use client";

import React, { useState, useEffect } from "react";
import {
  getModulos,
  createModulo,
  updateModulo,
  deactivateModulo,
  Modulo,
  ModulosFilters,
} from "../../actions/modulos";
import { Button } from "@/global/components/ui/Button";
import { Badge } from "@/global/components/ui/Badge";
import { Alert, AlertDescription } from "@/global/components/ui/Alert";
import { ConfirmationDialog } from "@/global/components/ui/ConfirmationDialog";
import { Input } from "@/global/components/ui/Input";
import { Select } from "@/global/components/ui/Select";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/global/components/ui/Table";
import {
  Pencil,
  Trash2,
  Plus,
  RefreshCw,
  Search,
  Package,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { ModuloFormDialog } from "./ModuloFormDialog";
import { useToast } from "@/global/components/ui/Toast";

export function ModulosPageClient() {
  const [modulos, setModulos] = useState<Modulo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedModulo, setSelectedModulo] = useState<Modulo | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [moduloToDelete, setModuloToDelete] = useState<Modulo | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const { addToast } = useToast();

  // Estados para paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [totalModulos, setTotalModulos] = useState(0);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  // Estados para filtros locales (antes de buscar)
  const [searchCodigo, setSearchCodigo] = useState("");
  const [searchNombre, setSearchNombre] = useState("");
  const [searchEstado, setSearchEstado] = useState("");
  const [searchSort, setSearchSort] = useState("_nombre_asc_");

  // Estados para filtros aplicados
  const [filters, setFilters] = useState<ModulosFilters>({
    codigo: "",
    nombre: "",
    activo: undefined,
    sort: "_nombre_asc_",
  });

  useEffect(() => {
    loadModulos();
  }, [currentPage, pageSize]);

  const loadModulos = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getModulos({
        page: currentPage,
        limit: pageSize,
        codigo: filters.codigo || undefined,
        nombre: filters.nombre || undefined,
        activo: filters.activo,
        sort: filters.sort,
      });

      setModulos(response.data.data);
      setTotalModulos(response.data.meta.total);
      setTotalPages(response.data.meta.lastPage);
    } catch (err) {
      setError("Error al cargar los módulos");
      addToast({
        title: "Error",
        description: "Error al cargar los módulos",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    const newFilters: ModulosFilters = {
      sort: searchSort,
    };

    if (searchCodigo.trim()) {
      newFilters.codigo = searchCodigo.trim();
    }

    if (searchNombre.trim()) {
      newFilters.nombre = searchNombre.trim();
    }

    if (searchEstado !== "") {
      newFilters.activo = searchEstado === "true";
    }

    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handleClearFilters = async () => {
    const defaultFilters = {
      codigo: "",
      nombre: "",
      activo: undefined,
      sort: "_nombre_asc_",
    };

    setSearchCodigo("");
    setSearchNombre("");
    setSearchEstado("");
    setSearchSort("_nombre_asc_");
    setFilters(defaultFilters);
    setCurrentPage(1);
  };

  const handleCreate = () => {
    setSelectedModulo(null);
    setIsFormOpen(true);
  };

  const handleEdit = (modulo: Modulo) => {
    setSelectedModulo(modulo);
    setIsFormOpen(true);
  };

  const handleDeleteConfirm = (modulo: Modulo) => {
    setModuloToDelete(modulo);
    setIsConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!moduloToDelete) return;

    try {
      setActionLoading(moduloToDelete.id);
      await deactivateModulo(moduloToDelete.id);
      setIsConfirmOpen(false);
      setModuloToDelete(null);
      await loadModulos();
    } catch (err) {
      setError("Error al desactivar el módulo");
      addToast({
        title: "Error",
        description: "Error al desactivar el módulo",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleFormSubmit = async (moduloData: any) => {
    try {
      if (selectedModulo) {
        await updateModulo(selectedModulo.id, moduloData);
      } else {
        await createModulo(moduloData);
      }
      setIsFormOpen(false);
      await loadModulos();
    } catch (err) {
      throw err;
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold flex items-center gap-2">
            <Package className="h-6 w-6" />
            Gestión de Módulos
          </h1>
          <p className="text-muted-foreground">
            Administra los módulos del sistema
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Módulo
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Filtros */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div>
          <label className="block text-sm font-medium mb-2">
            Buscar por código
          </label>
          <Input
            placeholder="Código del módulo..."
            value={searchCodigo}
            onChange={(e) => setSearchCodigo(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Buscar por nombre
          </label>
          <Input
            placeholder="Nombre del módulo..."
            value={searchNombre}
            onChange={(e) => setSearchNombre(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Estado</label>
          <Select
            value={searchEstado}
            onChange={(e) => setSearchEstado(e.target.value)}
          >
            <option value="">Todos</option>
            <option value="true">Activos</option>
            <option value="false">Inactivos</option>
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Ordenar por</label>
          <Select
            value={searchSort}
            onChange={(e) => setSearchSort(e.target.value)}
          >
            <option value="_codigo_asc_">Código A-Z</option>
            <option value="_codigo_desc_">Código Z-A</option>
            <option value="_nombre_asc_">Nombre A-Z</option>
            <option value="_nombre_desc_">Nombre Z-A</option>
          </Select>
        </div>

        <div className="flex items-end gap-2">
          <Button
            variant="outline"
            onClick={handleClearFilters}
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

      {/* Tabla de módulos */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Fecha Creación</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && modulos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-2">Cargando módulos...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : modulos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  No se encontraron módulos
                </TableCell>
              </TableRow>
            ) : (
              modulos.map((modulo) => (
                <TableRow key={modulo.id}>
                  <TableCell className="font-mono text-sm">
                    {modulo.codigo}
                  </TableCell>
                  <TableCell className="font-medium">{modulo.nombre}</TableCell>
                  <TableCell className="max-w-xs truncate">
                    {modulo.descripcion || "Sin descripción"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={modulo.activo ? "success" : "secondary"}>
                      {modulo.activo ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(modulo.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(modulo)}
                        disabled={actionLoading === modulo.id}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteConfirm(modulo)}
                        disabled={actionLoading === modulo.id || !modulo.activo}
                      >
                        {actionLoading === modulo.id ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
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
            {Math.min(currentPage * pageSize, totalModulos)} de {totalModulos}{" "}
            módulos
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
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
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-2 sm:px-3"
            >
              <span className="hidden sm:inline mr-1">Siguiente</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Formulario de módulo */}
      <ModuloFormDialog
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        modulo={selectedModulo}
        onSubmit={handleFormSubmit}
      />

      {/* Confirmación de eliminación */}
      <ConfirmationDialog
        open={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Desactivar Módulo"
        description={
          moduloToDelete
            ? `¿Estás seguro de que deseas desactivar el módulo "${moduloToDelete.nombre}"? Esta acción se puede revertir más tarde.`
            : ""
        }
        confirmText="Desactivar"
        loading={actionLoading === moduloToDelete?.id}
      />
    </div>
  );
}
