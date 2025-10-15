"use client";

import React, { useState, useEffect } from "react";
import {
  Shield,
  Plus,
  RefreshCw,
  Search,
  Filter,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Package,
  Loader2,
} from "lucide-react";
import { Button } from "@/global/components/ui/Button";
import { Input } from "@/global/components/ui/Input";
import { Select } from "@/global/components/ui/Select";
import { Badge } from "@/global/components/ui/Badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/global/components/ui/Table";
import { ConfirmationDialog } from "@/global/components/ui/ConfirmationDialog";
import { useToast } from "@/global/components/ui/Toast";
import {
  getPermisos,
  createPermiso,
  updatePermiso,
  deactivatePermiso,
  Permiso,
  PermisosFilters,
  getModulosActivos,
  Modulo,
} from "../../actions/permisos";
import {
  getAccionesActivas,
  Accion,
} from "../../actions/acciones";
import { PermisoFormDialog } from "./PermisoFormDialog";

export function PermisosPageClient() {
  const { addToast } = useToast();
  const [permisos, setPermisos] = useState<Permiso[]>([]);
  const [modulos, setModulos] = useState<Modulo[]>([]);
  const [acciones, setAcciones] = useState<Accion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedPermiso, setSelectedPermiso] = useState<Permiso | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [permisoToDelete, setPermisoToDelete] = useState<Permiso | null>(null);

  // Estados de paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPermisos, setTotalPermisos] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Estados de filtros
  const [filters, setFilters] = useState<PermisosFilters>({
    nombre: "",
    moduloId: undefined,
    accionId: undefined,
    activo: undefined,
    sort: "_codigo_asc_",
  });

  // Efecto para cargar módulos y acciones al montar el componente
  useEffect(() => {
    loadModulos();
    loadAcciones();
  }, []);

  // Efecto para cargar permisos cuando cambian las dependencias (solo paginación, módulos y acciones)
  useEffect(() => {
    if ((modulos.length > 0 || filters.moduloId === undefined) && 
        (acciones.length > 0 || filters.accionId === undefined)) {
      console.log("🔄 Cargando permisos por cambio en dependencias...");
      loadPermisos();
    }
  }, [currentPage, modulos, acciones, pageSize]);

  const loadModulos = async () => {
    try {
      console.log("🔄 Cargando módulos activos...");
      const response = await getModulosActivos();
      console.log("📦 Respuesta de módulos:", response);
      setModulos(response.data);
      console.log("✅ Módulos cargados exitosamente:", response.data.length);
    } catch (err) {
      console.error("❌ Error cargando módulos:", err);
      setError("Error al cargar los módulos");
    }
  };

  const loadAcciones = async () => {
    try {
      console.log("🔄 Cargando acciones activas...");
      const response = await getAccionesActivas();
      console.log("📦 Respuesta de acciones:", response);
      setAcciones(response.data);
      console.log("✅ Acciones cargadas exitosamente:", response.data.length);
    } catch (err) {
      console.error("❌ Error cargando acciones:", err);
      setError("Error al cargar las acciones");
    }
  };

  const loadPermisos = async () => {
    try {
      setLoading(true);
      setError(null);

      const filtrosCompletos = {
        page: currentPage,
        limit: pageSize,
        ...filters,
      };

      console.log("📋 Cargando permisos con filtros:", filtrosCompletos);
      const response = await getPermisos(filtrosCompletos);
      console.log("📦 Respuesta completa de permisos:", response);

      setPermisos(response.data.data);
      console.log("📊 Metadata de paginación:", response.data.meta);

      setTotalPages(response.data.meta.lastPage);
      setTotalPermisos(response.data.meta.total);
      console.log("✅ Paginación configurada:", {
        totalPages: response.data.meta.lastPage,
        totalPermisos: response.data.meta.total,
        currentPageRequested: currentPage,
        currentPageFromAPI: response.data.meta.currentPage,
      });
    } catch (err) {
      console.error("❌ Error loading permisos:", err);
      setError("Error al cargar los permisos");
      setPermisos([]);
      setTotalPages(1);
      setTotalPermisos(0);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (
    key: keyof PermisosFilters,
    value: string | number | undefined,
  ) => {
    console.log(`🔧 Cambio de filtro ${key}:`, value);
    const newFilters = { ...filters, [key]: value };
    console.log("🔧 Nuevos filtros:", newFilters);
    setFilters(newFilters);
    // No cambiar página aquí, se hará en handleSearch
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
  };

  const handleSearch = async () => {
    console.log("🔍 Ejecutando búsqueda con filtros:", filters);
    setCurrentPage(1);

    try {
      setLoading(true);
      setError(null);

      const filtrosCompletos = {
        page: 1,
        limit: pageSize,
        ...filters,
      };

      console.log(
        "📋 Cargando permisos con filtros de búsqueda:",
        filtrosCompletos,
      );
      const response = await getPermisos(filtrosCompletos);
      console.log("📦 Respuesta completa de permisos:", response);

      setPermisos(response.data.data);
      console.log("📊 Metadata de paginación:", response.data.meta);

      setTotalPages(response.data.meta.lastPage);
      setTotalPermisos(response.data.meta.total);
    } catch (err) {
      console.error("❌ Error loading permisos:", err);
      setError("Error al cargar los permisos");
      setPermisos([]);
      setTotalPages(1);
      setTotalPermisos(0);
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = async () => {
    const defaultFilters = {
      nombre: "",
      moduloId: undefined,
      accionId: undefined,
      activo: undefined,
      sort: "_codigo_asc_",
    };

    console.log("Limpiando filtros");
    setFilters(defaultFilters);
    setCurrentPage(1);

    // Cargar permisos directamente con los filtros por defecto
    try {
      setLoading(true);
      setError(null);

      const filtrosCompletos = {
        page: 1,
        limit: pageSize,
        ...defaultFilters,
      };

      console.log(
        "📋 Cargando permisos con filtros limpiados:",
        filtrosCompletos,
      );
      const response = await getPermisos(filtrosCompletos);
      console.log("📦 Respuesta completa de permisos:", response);

      setPermisos(response.data.data);
      console.log("📊 Metadata de paginación:", response.data.meta);

      setTotalPages(response.data.meta.lastPage);
      setTotalPermisos(response.data.meta.total);
    } catch (err) {
      console.error("❌ Error loading permisos:", err);
      setError("Error al cargar los permisos");
      setPermisos([]);
      setTotalPages(1);
      setTotalPermisos(0);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedPermiso(null);
    setIsFormOpen(true);
  };

  const handleEdit = (permiso: Permiso) => {
    console.log(permiso);
    setSelectedPermiso(permiso);
    setIsFormOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!permisoToDelete) return;

    try {
      setActionLoading(permisoToDelete.id);
      await deactivatePermiso(permisoToDelete.id);

      // Mostrar mensaje de éxito
      addToast({
        title: "Permiso eliminado",
        description: `El permiso ha sido eliminado exitosamente.`,
        variant: "success",
      });

      await loadPermisos();
    } catch (err) {
      setError("Error al eliminar el permiso");
      console.error("Error deleting permiso:", err);

      // Mostrar mensaje de error
      addToast({
        title: "Error",
        description: "Error al eliminar el permiso. Inténtalo de nuevo.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(null);
      setIsDeleteDialogOpen(false);
      setPermisoToDelete(null);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedPermiso) {
        await updatePermiso(selectedPermiso.id, data);

        // Mostrar mensaje de éxito dependiendo de si se activó o desactivó
        addToast({
          title: "Permiso modificado",
          description: `El permiso ha sido modificado exitosamente.`,
          variant: "success",
        });
      } else {
        await createPermiso(data);

        addToast({
          title: "Permiso creado",
          description: `El permiso ha sido creado exitosamente.`,
          variant: "success",
        });
      }

      setIsFormOpen(false);
      await loadPermisos();
    } catch (err: any) {
      console.error("Error saving permiso:", err);

      // Mostrar mensaje de error
      addToast({
        title: "Error al guardar",
        description: "No se pudo guardar el permiso. Inténtalo de nuevo.",
        variant: "destructive",
      });

      throw err;
    }
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Función para obtener el nombre del módulo por ID
  const getModuloNombre = (permiso: Permiso): string => {
    const modulo = modulos.find((m) => m.id === permiso.moduloId);
    return modulo ? modulo.nombre : "Sin módulo";
  };

  if (loading && currentPage === 1) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="h-6 w-6 animate-spin mr-2" />
        <span>Cargando permisos...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6" />
            Gestión de Permisos
          </h1>
          <p className="text-muted-foreground">
            Administra los permisos del sistema
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Permiso
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Filtros */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 space-y-4">
        <h2 className="text-lg font-semibold mb-4">Filtros de Búsqueda</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          {/* Buscar por nombre */}
          <div>
            <label
              htmlFor="search-nombre"
              className="block text-sm font-medium mb-2"
            >
              Buscar por nombre
            </label>
            <Input
              id="search-nombre"
              type="text"
              placeholder="Nombre del permiso..."
              value={filters.nombre}
              onChange={(e) => {
                console.log(
                  "🔍 Actualizando filtro de búsqueda:",
                  e.target.value,
                );
                handleFilterChange("nombre", e.target.value);
              }}
              className="w-full"
            />
          </div>

          {/* Filtro por módulo */}
          <div>
            <label
              htmlFor="filter-modulo"
              className="block text-sm font-medium mb-2"
            >
              Filtrar por módulo
            </label>
            <Select
              value={filters.moduloId?.toString() || ""}
              onChange={(e) => {
                const value = e.target.value;
                console.log("🔧 Cambio de filtro módulo:", value);
                handleFilterChange(
                  "moduloId",
                  value ? Number(value) : undefined,
                );
              }}
            >
              <option value="">Todos los módulos</option>
              {modulos.map((modulo) => (
                <option key={modulo.id} value={modulo.id}>
                  {modulo.nombre}
                </option>
              ))}
            </Select>
          </div>

          {/* Filtro por acción */}
          <div>
            <label
              htmlFor="filter-accion"
              className="block text-sm font-medium mb-2"
            >
              Filtrar por acción
            </label>
            <Select
              value={filters.accionId?.toString() || ""}
              onChange={(e) => {
                const value = e.target.value;
                console.log("🔧 Cambio de filtro acción:", value);
                handleFilterChange("accionId", value ? Number(value) : undefined);
              }}
              disabled={acciones.length === 0}
            >
              <option value="">Todas las acciones</option>
              {acciones.map((accion) => (
                <option key={accion.id} value={accion.id}>
                  {accion.nombre}
                </option>
              ))}
            </Select>
          </div>

          {/* Filtro por estado */}
          <div>
            <label
              htmlFor="filter-estado"
              className="block text-sm font-medium mb-2"
            >
              Filtrar por estado
            </label>
            <Select
              value={filters.activo?.toString() || ""}
              onChange={(e) => {
                const value = e.target.value;
                console.log("🔧 Cambio de filtro estado:", value);
                if (value === "") {
                  handleFilterChange("activo", undefined);
                } else {
                  handleFilterChange("activo", value === "true");
                }
              }}
            >
              <option value="">Todos los estados</option>
              <option value="true">Activos</option>
              <option value="false">Inactivos</option>
            </Select>
          </div>

          {/* Filtro de ordenamiento */}
          <div>
            <label
              htmlFor="filter-sort"
              className="block text-sm font-medium mb-2"
            >
              Ordenar por
            </label>
            <Select
              value={filters.sort || "_codigo_asc_"}
              onChange={(e) => {
                const value = e.target.value;
                console.log("🔧 Cambio de ordenamiento:", value);
                handleFilterChange("sort", value);
              }}
            >
              <option value="_codigo_asc_">Código (A-Z)</option>
              <option value="_codigo_desc_">Código (Z-A)</option>
              <option value="_nombre_asc_">Nombre (A-Z)</option>
              <option value="_nombre_desc_">Nombre (Z-A)</option>
              <option value="_accion_asc_">Acción (A-Z)</option>
              <option value="_accion_desc_">Acción (Z-A)</option>
            </Select>
          </div>

          {/* Elementos por página */}
          <div>
            <label
              htmlFor="filter-pagesize"
              className="block text-sm font-medium mb-2"
            >
              Elementos por página
            </label>
            <Select
              value={pageSize.toString()}
              onChange={(e) => {
                const value = e.target.value;
                console.log("🔧 Cambio de página size:", value);
                handlePageSizeChange(Number(value));
              }}
            >
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
            </Select>
          </div>
        </div>

        {/* Botones de acción para filtros */}
        <div className="flex gap-2 justify-end">
          <Button
            onClick={handleClearFilters}
            variant="outline"
            size="sm"
            disabled={loading}
          >
            Limpiar
          </Button>
          <Button onClick={handleSearch} size="sm" disabled={loading}>
            <Search className="h-4 w-4 mr-2" />
            Buscar
          </Button>
        </div>
      </div>

      {/*Tabla de permisos */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Módulo</TableHead>
              <TableHead>Acción</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Fecha Creación</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {permisos.length === 0 ? (
              loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    <RefreshCw className="h-4 w-4 animate-spin mx-auto mb-2" />
                    Cargando...
                  </TableCell>
                </TableRow>
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No se encontraron permisos
                  </TableCell>
                </TableRow>
              )
            ) : (
              permisos.map((permiso) => (
                <TableRow key={permiso.id}>
                  <TableCell className="font-mono text-sm">
                    {permiso.codigo}
                  </TableCell>
                  <TableCell className="font-medium">
                    {permiso.nombre}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{getModuloNombre(permiso)}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {permiso.accionRelacion?.nombre || permiso.accion || 'N/A'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={permiso.activo ? "default" : "secondary"}>
                      {permiso.activo ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {permiso.createdAt
                      ? new Date(permiso.createdAt).toLocaleDateString()
                      : "N/A"}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleEdit(permiso)}
                        variant="outline"
                        size="sm"
                        disabled={actionLoading === permiso.id}
                        title="Editar Permiso"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setPermisoToDelete(permiso);
                          setIsDeleteDialogOpen(true);
                        }}
                        disabled={actionLoading === permiso.id}
                        title="Eliminar Permiso"
                      >
                        <Trash2 className="h-4 w-4" />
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
            {Math.min(currentPage * pageSize, totalPermisos)} de {totalPermisos}{" "}
            permisos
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

      {/* Formulario de permiso */}
      <PermisoFormDialog
        open={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedPermiso(null);
        }}
        permiso={selectedPermiso}
        modulos={modulos}
        onSubmit={handleFormSubmit}
      />

      {/* Dialogo de confirmación de eliminación */}
      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setPermisoToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="¿Eliminar permiso?"
        message={`¿Estás seguro de que deseas eliminar permanentemente el permiso "${permisoToDelete?.nombre}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        isLoading={actionLoading !== null}
      />
    </div>
  );
}
