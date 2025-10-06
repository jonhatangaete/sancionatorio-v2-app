
"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/global/components/ui/Button";
import { Input } from "@/global/components/ui/Input";
import { Select } from "@/global/components/ui/Select";
import { Badge } from "@/global/components/ui/Badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/global/components/ui/Table";
import { ConfirmationDialog } from "@/global/components/ui/ConfirmationDialog";
import { useToast } from "@/global/components/ui/Toast";
import { HomeScreenFormDialog } from "./HomeScreenFormDialog";
import {
  HomeScreen,
  getHomeScreens,
  createHomeScreen,
  updateHomeScreen,
  deleteHomeScreen,
  activateHomeScreen,
  CreateHomeScreenData,
  UpdateHomeScreenData,
  HomeScreensFilters,
} from "../../actions/home-screens";
import {
  Monitor,
  Plus,
  Search,
  Edit,
  Trash2,
  Power,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export function HomeScreensPageClient() {
  const { addToast } = useToast();
  const [homeScreens, setHomeScreens] = useState<HomeScreen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Estados para filtros locales (antes de buscar)
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");

  // Estados para filtros aplicados
  const [filters, setFilters] = useState<HomeScreensFilters>({
    nombrePantalla: "",
    activo: undefined,
    sort: "created_at:desc",
  });

  // Estados para modales y acciones
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showActivateDialog, setShowActivateDialog] = useState(false);
  const [selectedHomeScreen, setSelectedHomeScreen] = useState<HomeScreen | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const loadHomeScreens = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const filtrosCompletos = {
        page: currentPage,
        limit: pageSize,
        ...filters,
      };

      console.log('📋 Cargando pantallas con filtros:', filtrosCompletos);
      const response = await getHomeScreens(filtrosCompletos);
      console.log('📦 Respuesta completa de pantallas:', response);

      setHomeScreens(response.data);
      if (response.meta) {
        setTotalPages(response.meta.lastPage || Math.ceil(response.meta.total / pageSize));
        setTotalItems(response.meta.total);
      }
    } catch (err) {
      console.error("❌ Error loading home screens:", err);
      setError("Error al cargar las pantallas");
      setHomeScreens([]);
      setTotalPages(1);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  }, [filters, currentPage, pageSize]);

  useEffect(() => {
    loadHomeScreens();
  }, [loadHomeScreens]);

  const handleFilterChange = (
    key: keyof HomeScreensFilters,
    value: string | boolean | undefined,
  ) => {
    console.log(`🔧 Cambio de filtro ${key}:`, value);
    const newFilters = { ...filters, [key]: value };
    console.log("🔧 Nuevos filtros:", newFilters);
    setFilters(newFilters);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
  };

  const handleSearch = async () => {
    console.log("🔍 Ejecutando búsqueda con filtros:", { searchTerm, statusFilter });
    
    const newFilters: HomeScreensFilters = {
      sort: "created_at:desc",
    };
    
    if (searchTerm.trim()) {
      newFilters.nombrePantalla = searchTerm.trim();
    }
    
    if (statusFilter !== "") {
      newFilters.activo = statusFilter === "true";
    }
    
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handleClearFilters = async () => {
    const defaultFilters = {
      nombrePantalla: "",
      activo: undefined,
      sort: "created_at:desc",
    };

    console.log("Limpiando filtros");
    setSearchTerm("");
    setStatusFilter("");
    setFilters(defaultFilters);
    setCurrentPage(1);
  };

  const handleCreate = () => {
    setSelectedHomeScreen(null);
    setShowFormDialog(true);
  };

  const handleEdit = (homeScreen: HomeScreen) => {
    setSelectedHomeScreen(homeScreen);
    setShowFormDialog(true);
  };

  const handleDelete = (homeScreen: HomeScreen) => {
    setSelectedHomeScreen(homeScreen);
    setShowDeleteDialog(true);
  };

  const handleActivate = (homeScreen: HomeScreen) => {
    setSelectedHomeScreen(homeScreen);
    setShowActivateDialog(true);
  };

  const handleSubmit = async (data: CreateHomeScreenData | UpdateHomeScreenData) => {
    try {
      if (selectedHomeScreen) {
        console.log("Datos a enviar para actualizar:", data);
        await updateHomeScreen(selectedHomeScreen.id, data as UpdateHomeScreenData);
        addToast({
          variant: "success",
          title: "Pantalla modificada",
          description: "La pantalla ha sido modificada exitosamente",
        });
      } else {
        console.log("Datos a enviar para crear:", data);
        await createHomeScreen(data as CreateHomeScreenData);
        addToast({
          variant: "success",
          title: "Pantalla creada",
          description: "La pantalla ha sido creada exitosamente",
        });
      }
      setShowFormDialog(false);
      loadHomeScreens();
    } catch (error: any) {
      console.error("Error en handleSubmit:", error);

      let errorMessage = selectedHomeScreen ? "Error al actualizar la pantalla" : "Error al crear la pantalla";

      // Si es un error de validación, mostrar errores específicos
      if (error.status === 422) {
        const errorMessages: string[] = [];

        // Procesar errores de validación
        if (error.errors && Array.isArray(error.errors)) {
          error.errors.forEach((err: any) => {
            if (err.field && err.message) {
              // Crear mensajes más amigables para los campos
              let fieldName = err.field;

              if (err.field.includes('noticias.') && err.field.includes('.descripcion')) {
                fieldName = 'Descripción de la noticia';
              } else if (err.field.includes('noticias.') && err.field.includes('.titulo')) {
                fieldName = 'Título de la noticia';
              } else if (err.field.includes('enlaces.') && err.field.includes('.titulo')) {
                fieldName = 'Título del enlace';
              } else if (err.field.includes('enlaces.') && err.field.includes('.enlace')) {
                fieldName = 'URL del enlace';
              } else if (err.field === 'nombrePantalla') {
                  fieldName = 'Nombre de la pantalla';
              } else if (err.field === 'descripcion_principal') {
                fieldName = 'Descripción principal';
              }

              errorMessages.push(`${fieldName}: ${err.message}`);
            } else if (err.message) {
              errorMessages.push(err.message);
            }
          });
        }

        // Si se encontraron errores específicos, mostrarlos
        if (errorMessages.length > 0) {
          errorMessage = errorMessages.join('\n');
        } else if (error.errores && typeof error.errores === 'object') {
          // Si errores viene como objeto, convertir a array de mensajes
          const errorArray = Object.values(error.errores);
          errorMessage = errorArray.join('\n');
        } else {
          errorMessage = error.message || error.msg || "Error de validación en los datos enviados";
        }
      } else {
        errorMessage = error.message || error.msg || errorMessage;
      }

      addToast({
        variant: "destructive",
        title: "Error al guardar",
        description: errorMessage,
      });

      throw error;
    }
  };

  const confirmDelete = async () => {
    if (!selectedHomeScreen) return;

    try {
      setActionLoading(selectedHomeScreen.id);
      await deleteHomeScreen(selectedHomeScreen.id);
      addToast({
        title: "Pantalla eliminada",
        description: "La pantalla ha sido eliminada exitosamente",
        variant: "success",
      });
      setShowDeleteDialog(false);
      loadHomeScreens();
    } catch (error: any) {
      console.error("Error deleting home screen:", error);
      const errorMessage = error?.message || "Error al eliminar la pantalla";
      addToast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    } finally {
      setActionLoading(null);
      setShowDeleteDialog(false);
    }
  };

  const confirmActivate = async () => {
    if (!selectedHomeScreen) return;

    try {
      setActionLoading(selectedHomeScreen.id);
      await activateHomeScreen(selectedHomeScreen.id);
      addToast({
        variant: "success",
        title: "Pantalla activada",
        description: "La pantalla ha sido activada exitosamente",
      });
      setShowActivateDialog(false);
      loadHomeScreens();
    } catch (error) {
      console.error("Error activating home screen:", error);
      addToast({
        variant: "destructive",
        title: "Error",
        description: "Error al activar la pantalla",
      });
    } finally {
      setActionLoading(null);
      setShowActivateDialog(false);
    }
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  if (loading && currentPage === 1) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="h-6 w-6 animate-spin mr-2" />
        <span>Cargando pantallas...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Monitor className="h-6 w-6" />
            Gestión de Pantallas
          </h1>
          <p className="text-muted-foreground">
            Administra las pantallas de inicio del sistema
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Nueva Pantalla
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
              placeholder="Nombre de la pantalla..."
              value={searchTerm}
              onChange={(e) => {
                console.log("🔍 Actualizando filtro de búsqueda:", e.target.value);
                setSearchTerm(e.target.value);
              }}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full"
            />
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
              value={statusFilter}
              onChange={(e) => {
                const value = e.target.value;
                console.log("🔧 Cambio de filtro estado:", value);
                setStatusFilter(value);
              }}
            >
              <option value="">Todos los estados</option>
              <option value="true">Activas</option>
              <option value="false">Inactivas</option>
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
              value={filters.sort || "created_at:desc"}
              onChange={(e) => {
                const value = e.target.value;
                console.log("🔧 Cambio de ordenamiento:", value);
                handleFilterChange("sort", value);
              }}
            >
              <option value="created_at:desc">Fecha (Más reciente)</option>
              <option value="created_at:asc">Fecha (Más antiguo)</option>
              <option value="nombre_pantalla:asc">Nombre (A-Z)</option>
              <option value="nombre_pantalla:desc">Nombre (Z-A)</option>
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

      {/* Tabla de pantallas */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Nombre de Pantalla</TableHead>
              <TableHead>Versión</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Fecha Creación</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {homeScreens.length === 0 ? (
              loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <RefreshCw className="h-4 w-4 animate-spin mx-auto mb-2" />
                    Cargando...
                  </TableCell>
                </TableRow>
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No se encontraron pantallas
                  </TableCell>
                </TableRow>
              )
            ) : (
              homeScreens.map((homeScreen) => (
                <TableRow key={homeScreen.id}>
                  <TableCell className="font-medium">
                    {homeScreen.id}
                  </TableCell>
                  <TableCell className="font-medium">
                    {homeScreen.nombre_pantalla || homeScreen.nombrePantalla || 'Sin nombre'}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{homeScreen.version}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={homeScreen.activo ? "default" : "secondary"}>
                      {homeScreen.activo ? "Activa" : "Inactiva"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {homeScreen.created_at || homeScreen.createdAt
                      ? new Date(homeScreen.created_at || homeScreen.createdAt).toLocaleDateString('es-ES')
                      : 'Sin fecha'}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {!homeScreen.activo && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleActivate(homeScreen)}
                          disabled={actionLoading === homeScreen.id}
                          title="Activar Pantalla"
                        >
                          <Power className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        onClick={() => handleEdit(homeScreen)}
                        variant="outline"
                        size="sm"
                        disabled={actionLoading === homeScreen.id}
                        title="Editar Pantalla"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(homeScreen)}
                        disabled={actionLoading === homeScreen.id || homeScreen.activo}
                        title="Eliminar Pantalla"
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
            {Math.min(currentPage * pageSize, totalItems)} de {totalItems} pantallas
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

      {/* Modales */}
      <HomeScreenFormDialog
        open={showFormDialog}
        onClose={() => {
          setShowFormDialog(false);
          setSelectedHomeScreen(null);
        }}
        homeScreen={selectedHomeScreen}
        onSubmit={handleSubmit}
      />

      <ConfirmationDialog
        open={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedHomeScreen(null);
        }}
        onConfirm={confirmDelete}
        title="¿Eliminar pantalla?"
        message={`¿Estás seguro de que deseas eliminar permanentemente la pantalla "${selectedHomeScreen?.nombre_pantalla || selectedHomeScreen?.nombrePantalla}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        isLoading={actionLoading !== null}
      />

      <ConfirmationDialog
        open={showActivateDialog}
        onClose={() => {
          setShowActivateDialog(false);
          setSelectedHomeScreen(null);
        }}
        onConfirm={confirmActivate}
        title="Activar Pantalla"
        message={`¿Estás seguro de que deseas activar la pantalla "${selectedHomeScreen?.nombre_pantalla || selectedHomeScreen?.nombrePantalla}"? Esto desactivará la pantalla actualmente activa.`}
        confirmText="Activar"
        cancelText="Cancelar"
        confirmVariant="default"
        isLoading={actionLoading !== null}
      />
    </div>
  );
}
