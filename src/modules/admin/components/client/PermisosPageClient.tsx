"use client";

import React, { useState, useEffect } from "react";
import { Shield, Plus, RefreshCw, Search, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/global/components/ui/Button";
import { Input } from "@/global/components/ui/Input";
import { Select } from "@/global/components/ui/Select";
import { Badge } from "@/global/components/ui/Badge";
import { ConfirmationDialog } from "@/global/components/ui/ConfirmationDialog";
import { useToast } from "@/global/components/ui/Toast";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/global/components/ui/Table";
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
import { getAccionesActivas, Accion } from "../../actions/acciones";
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
  const [totalPermisos, setTotalPermisos] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Estados de filtros locales (antes de buscar)
  const [searchNombre, setSearchNombre] = useState("");
  const [searchModulo, setSearchModulo] = useState("");
  const [searchAccion, setSearchAccion] = useState("");
  const [searchEstado, setSearchEstado] = useState("");
  const [searchSort, setSearchSort] = useState("_codigo_asc_");

  // Estados de filtros aplicados
  const [filters, setFilters] = useState<PermisosFilters>({
    nombre: "",
    moduloId: undefined,
    accionId: undefined,
    activo: undefined,
    sort: "_codigo_asc_",
  });

  useEffect(() => {
    loadModulos();
    loadAcciones();
  }, []);

  useEffect(() => {
    if (
      (modulos.length > 0 || filters.moduloId === undefined) &&
      (acciones.length > 0 || filters.accionId === undefined)
    ) {
      loadPermisos();
    }
  }, [currentPage, pageSize, modulos, acciones, filters]); // Added filters to dependency array

  const loadModulos = async () => {
    try {
      const response = await getModulosActivos();
      setModulos(response.data);
    } catch (err) {
      addToast({
        title: "Error",
        description: "Error al cargar los módulos",
        variant: "destructive",
      });
      setError("Error al cargar los módulos");
    }
  };

  const loadAcciones = async () => {
    try {
      const response = await getAccionesActivas();
      setAcciones(response.data);
    } catch (err) {
      addToast({
        title: "Error",
        description: "Error al cargar las acciones",
        variant: "destructive",
      });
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

      const response = await getPermisos(filtrosCompletos);

      setPermisos(response.data.data);
      setTotalPermisos(response.data.meta.total);
    } catch (err) {
      addToast({
        title: "Error",
        description: "Error al cargar los permisos",
        variant: "destructive",
      });
      setError("Error al cargar los permisos");
      setPermisos([]);
      setTotalPermisos(0);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    const newFilters: PermisosFilters = {
      sort: searchSort,
    };

    if (searchNombre.trim()) {
      newFilters.nombre = searchNombre.trim();
    }

    if (searchModulo) {
      newFilters.moduloId = Number(searchModulo);
    }

    if (searchAccion) {
      newFilters.accionId = Number(searchAccion);
    }

    if (searchEstado !== "") {
      newFilters.activo = searchEstado === "true";
    }

    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handleClearFilters = async () => {
    const defaultFilters: PermisosFilters = {
      nombre: "",
      moduloId: undefined,
      accionId: undefined,
      activo: undefined,
      sort: "_codigo_asc_",
    };

    setSearchNombre("");
    setSearchModulo("");
    setSearchAccion("");
    setSearchEstado("");
    setSearchSort("_codigo_asc_");
    setFilters(defaultFilters);
    setCurrentPage(1);
  };

  const handleCreate = () => {
    setSelectedPermiso(null);
    setIsFormOpen(true);
  };

  const handleEdit = (permiso: Permiso) => {
    setSelectedPermiso(permiso);
    setIsFormOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!permisoToDelete) return;

    try {
      setActionLoading(permisoToDelete.id);
      await deactivatePermiso(permisoToDelete.id);

      addToast({
        title: "Permiso eliminado",
        description: `El permiso ha sido eliminado exitosamente.`,
        variant: "success",
      });

      await loadPermisos();
    } catch (err) {
      setError("Error al eliminar el permiso");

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

      addToast({
        title: "Error al guardar",
        description: "No se pudo guardar el permiso. Inténtalo de nuevo.",
        variant: "destructive",
      });

      throw err;
    }
  };

  const getModuloNombre = (permiso: Permiso): string => {
    const modulo = modulos.find((m) => m.id === permiso.moduloId);
    return modulo ? modulo.nombre : "Sin módulo";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold flex items-center gap-2">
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
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div>
          <label className="block text-sm font-medium mb-2">
            Buscar por nombre
          </label>
          <Input
            type="text"
            placeholder="Nombre del permiso..."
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
          <label className="block text-sm font-medium mb-2">
            Filtrar por módulo
          </label>
          <Select
            value={searchModulo}
            onChange={(e) => setSearchModulo(e.target.value)}
          >
            <option value="">Todos los módulos</option>
            {modulos.map((modulo) => (
              <option key={modulo.id} value={modulo.id}>
                {modulo.nombre}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Filtrar por acción
          </label>
          <Select
            value={searchAccion}
            onChange={(e) => setSearchAccion(e.target.value)}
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

        <div>
          <label className="block text-sm font-medium mb-2">
            Filtrar por estado
          </label>
          <Select
            value={searchEstado}
            onChange={(e) => setSearchEstado(e.target.value)}
          >
            <option value="">Todos los estados</option>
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
            <option value="_codigo_asc_">Código (A-Z)</option>
            <option value="_codigo_desc_">Código (Z-A)</option>
            <option value="_nombre_asc_">Nombre (A-Z)</option>
            <option value="_nombre_desc_">Nombre (Z-A)</option>
            <option value="_accion_asc_">Acción (A-Z)</option>
            <option value="_accion_desc_">Acción (Z-A)</option>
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

      {/* Tabla */}
      <div className="border rounded-lg overflow-hidden">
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
            {loading && permisos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-2">Cargando permisos...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : permisos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  No se encontraron permisos
                </TableCell>
              </TableRow>
            ) : (
              permisos.map((permiso) => (
                <TableRow key={permiso.id}>
                  <TableCell>
                    <span className="font-mono text-sm">{permiso.codigo}</span>
                  </TableCell>
                  <TableCell className="font-medium">
                    {permiso.nombre}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{getModuloNombre(permiso)}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {permiso.accionRelacion?.nombre ||
                        permiso.accion ||
                        "N/A"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={permiso.activo ? "default" : "secondary"}>
                      {permiso.activo ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {permiso.createdAt
                        ? new Date(permiso.createdAt).toLocaleDateString()
                        : "N/A"}
                    </span>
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
      {Math.ceil(totalPermisos / pageSize) > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-muted-foreground text-center sm:text-left">
            Mostrando {(currentPage - 1) * pageSize + 1} a{" "}
            {Math.min(currentPage * pageSize, totalPermisos)} de {totalPermisos}{" "}
            permisos
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-2 sm:px-3"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              <span className="hidden sm:inline ml-1">Anterior</span>
            </Button>
            <span className="text-xs sm:text-sm whitespace-nowrap px-2">
              Página {currentPage} de {Math.ceil(totalPermisos / pageSize)}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === Math.ceil(totalPermisos / pageSize)}
              className="px-2 sm:px-3"
            >
              <span className="hidden sm:inline mr-1">Siguiente</span>
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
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
