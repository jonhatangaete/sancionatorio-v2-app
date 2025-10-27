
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
import { DataTable, Column } from "@/global/components/ui/DataTables";
import { 
  Pencil, 
  Trash2, 
  Plus, 
  RefreshCw, 
  Search, 
  Package,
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

  // Estados para paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [totalModulos, setTotalModulos] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Estados para filtros locales (antes de buscar)
  const [searchCodigo, setSearchCodigo] = useState("");
  const [searchNombre, setSearchNombre] = useState("");
  const [searchEstado, setSearchEstado] = useState("");
  const [searchSort, setSearchSort] = useState("_nombre_asc_");

  // Estados para filtros aplicados
  const [filters, setFilters] = useState<ModulosFilters>({
    codigo: '',
    nombre: '',
    activo: undefined,
    sort: '_nombre_asc_'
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
    } catch (err) {
      setError("Error al cargar los módulos");
      console.error("Error loading modulos:", err);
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
      codigo: '',
      nombre: '',
      activo: undefined,
      sort: '_nombre_asc_'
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

  const columns: Column<Modulo>[] = [
    {
      key: "codigo",
      header: "Código",
      sortable: true,
      priority: 2,
      cell: (modulo) => (
        <span className="font-mono text-sm">{modulo.codigo}</span>
      ),
    },
    {
      key: "nombre",
      header: "Nombre",
      sortable: true,
      alwaysShow: true,
      priority: 1,
      cell: (modulo) => (
        <span className="font-medium">{modulo.nombre}</span>
      ),
    },
    {
      key: "descripcion",
      header: "Descripción",
      priority: 3,
      cell: (modulo) => (
        <span className="max-w-xs truncate">
          {modulo.descripcion || "Sin descripción"}
        </span>
      ),
    },
    {
      key: "activo",
      header: "Estado",
      sortable: true,
      priority: 4,
      cell: (modulo) => (
        <Badge variant={modulo.activo ? "success" : "secondary"}>
          {modulo.activo ? "Activo" : "Inactivo"}
        </Badge>
      ),
    },
    {
      key: "createdAt",
      header: "Fecha Creación",
      sortable: true,
      priority: 5,
      cell: (modulo) => (
        <span className="text-sm text-muted-foreground">
          {new Date(modulo.createdAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: "acciones",
      header: "Acciones",
      alwaysShow: true,
      priority: 0,
      cell: (modulo) => (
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
      ),
    },
  ];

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
          <label className="block text-sm font-medium mb-2">Buscar por código</label>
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
          <label className="block text-sm font-medium mb-2">Buscar por nombre</label>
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
        <DataTable
          columns={columns}
          data={modulos}
          loading={loading}
          pageSize={pageSize}
          currentPage={currentPage}
          totalItems={totalModulos}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          searchable={false}
        />
      </div>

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
