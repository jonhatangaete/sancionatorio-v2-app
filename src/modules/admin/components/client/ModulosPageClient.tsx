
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
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/global/components/ui/Table";
import { Badge } from "@/global/components/ui/Badge";
import { Alert, AlertDescription } from "@/global/components/ui/Alert";
import { ConfirmationDialog } from "@/global/components/ui/ConfirmationDialog";
import { Input } from "@/global/components/ui/Input";
import { Select } from "@/global/components/ui/Select";
import { 
  Pencil, 
  Trash2, 
  Plus, 
  RefreshCw, 
  Search, 
  Package,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { ModuloFormDialog } from "./ModuloFormDialog";

export function ModulosPageClient() {
  const [modulos, setModulos] = useState<Modulo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedModulo, setSelectedModulo] = useState<Modulo | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [moduloToDelete, setModuloToDelete] = useState<Modulo | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  // Estados para paginación y filtros
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalModulos, setTotalModulos] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<ModulosFilters>({
    codigo: '',
    nombre: '',
    activo: undefined,
    sort: '_nombre_asc_'
  });

  // Cargar módulos al montar el componente y cuando cambien los filtros
  useEffect(() => {
    loadModulos();
  }, [currentPage, pageSize, filters.activo, filters.sort]);

  // Separar el efecto para los filtros de texto con debounce
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (filters.nombre !== undefined || filters.codigo !== undefined) {
        loadModulos();
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [filters.nombre, filters.codigo]);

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
      setTotalPages(response.data.meta.totalPages);
      setTotalModulos(response.data.meta.total);
    } catch (err) {
      setError("Error al cargar los módulos");
      console.error("Error loading modulos:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: keyof ModulosFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1); // Reset to first page when filtering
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
      console.error("Error deleting modulo:", err);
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

  const handleRefresh = () => {
    loadModulos();
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (loading && modulos.length === 0) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">Cargando módulos...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Package className="h-6 w-6" />
            Gestión de Módulos
          </h1>
          <p className="text-muted-foreground">
            Administra los módulos del sistema
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualizar
          </Button>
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div>
          <label className="block text-sm font-medium mb-2">Buscar por código</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Código del módulo..."
              value={filters.codigo || ''}
              onChange={(e) => handleFilterChange('codigo', e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Buscar por nombre</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Nombre del módulo..."
              value={filters.nombre || ''}
              onChange={(e) => handleFilterChange('nombre', e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Estado</label>
          <Select
            value={filters.activo === undefined ? 'all' : filters.activo.toString()}
            onChange={(e) => {
              const value = e.target ? e.target.value : e;
              handleFilterChange('activo', value === 'all' ? undefined : value === 'true');
            }}
          >
            <option value="all">Todos</option>
            <option value="true">Activos</option>
            <option value="false">Inactivos</option>
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Ordenar por</label>
          <Select
            value={filters.sort || '_nombre_asc_'}
            onChange={(e) => {
              const value = e.target ? e.target.value : e;
              handleFilterChange('sort', value);
            }}
          >
            <option value="_codigo_asc_">Código A-Z</option>
            <option value="_codigo_desc_">Código Z-A</option>
            <option value="_nombre_asc_">Nombre A-Z</option>
            <option value="_nombre_desc_">Nombre Z-A</option>
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Elementos por página</label>
          <Select
            value={pageSize.toString()}
            onChange={(e) => {
              const value = e.target ? e.target.value : e;
              setPageSize(Number(value));
              setCurrentPage(1);
            }}
          >
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </Select>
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
            {modulos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  {loading ? "Cargando..." : "No se encontraron módulos"}
                </TableCell>
              </TableRow>
            ) : (
              modulos.map((modulo) => (
                <TableRow key={modulo.id}>
                  <TableCell className="font-mono text-sm">
                    {modulo.codigo}
                  </TableCell>
                  <TableCell className="font-medium">
                    {modulo.nombre}
                  </TableCell>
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
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Mostrando {(currentPage - 1) * pageSize + 1} a{" "}
            {Math.min(currentPage * pageSize, totalModulos)} de {totalModulos} módulos
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Button>
            <span className="text-sm">
              Página {currentPage} de {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Siguiente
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
