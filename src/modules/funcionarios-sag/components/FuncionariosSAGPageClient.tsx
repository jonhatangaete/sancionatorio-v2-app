"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/global/components/ui/Button";
import { Input } from "@/global/components/ui/Input";
import { Select } from "@/global/components/ui/Select";
import { DataTable, Column } from "@/global/components/ui/DataTables";
import { Badge } from "@/global/components/ui/Badge";
import ConfirmationDialog from "@/global/components/ui/ConfirmationDialog";
import {
  QueryParams,
} from "../types";
import { useToast } from "@/global/components/ui/Toast";

import {
  Plus,
  Search,
  Eye,
  Edit,
  Power,
  PowerOff,
  AlertTriangle,
  RefreshCcw,
  Loader2,
} from "lucide-react";


import { createUser, getFuncionariosSAG, getRegions, toggleUserActive } from "../actions/usuarios";
import FuncionarioForm from "./FuncionarioForm";
import { getOficinas } from "../actions/oficinas";

export function FuncionariosSAGPageClient() {
  const router = useRouter();
  const { addToast } = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState<any | undefined>();
  const [regions, setRegions] = useState<any[]>([]);
  const [cargandoOficinas, setCargandoOficinas] = useState(false);
  const [cargandoRegiones, setCargandoRegiones] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState<Set<number>>(new Set());
  const [oficinas, setOficinas] = useState<any[]>([]);
  const isFiltroHabilitado = false; // Cambiar a false para deshabilitar el filtro de oficina
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message?: string;
    userName?: string;
    onConfirm: () => void;
    variant?: "default" | "destructive";
  }>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
  });

  // Filtros
  const [filters, setFilters] = useState<QueryParams>({
    email: "",
    nombre: "",
    apellido1: "",
    apellido2: "",
    rut: "",
    oficinaUUID: undefined,
    codigoRegion: undefined,
    deleted: false,
    page: 1,
    limit: 10,
    details: true,
    paginate: true,
  });

  // Paginación
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    perPage: 10,
  });

  const [bulkActionData, setBulkActionData] = useState<{
    action: string;
    data?: any;
  }>({ action: "" });


  useEffect(() => {
    addToast({
        title: "Aviso",
        description: "Los filtros por RUT y oficina están deshabilitados temporalmente.",
        variant: "alert",
    });
  }, [])
  useEffect(() => {
    loadUsers();
    loadRegions();
    loadOficinas();
  }, []);

  const loadUsers = async (customFilters?: QueryParams) => {
    try {
      setLoading(true);
      const filtersToUse = customFilters || filters;
      const response = await getFuncionariosSAG(filtersToUse);
      setUsers(response.data);
      setPagination({
        currentPage: response.meta.currentPage,
        totalPages: response.meta.lastPage,
        totalItems: response.meta.total,
        perPage: response.meta.perPage,
      });
    } catch (error) {
      addToast({
        title: "Error",
        description: `Error al cargar los usuarios.`,
        variant: "destructive",
      })
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers()
  }, [filters.page, filters.limit])

  const loadRegions = async () => {
    try {
      const response = await getRegions();
      setRegions(response.data);
    } catch (error) {
      addToast({
        title: "Error",
        description: `Error al cargar las regiones.`,
        variant: "destructive",
      })
    }
  };

  const loadOficinas = async () => {
    try {
      setCargandoOficinas(true)
      const response = await getOficinas({ codigoRegion: filters.codigoRegion });
      if (response.success) {
        setOficinas(response.data);
      }
    } catch (error) {
      addToast({
        title: "Error",
        description: `Error al cargar las oficinas.`,
        variant: "destructive",
      })
    } finally {
      setCargandoOficinas(false)
    }
  };

  useEffect(() => {
    
    if (filters.codigoRegion) {
      if (!isFiltroHabilitado) {
        return;
      }
      setOficinas([])
      loadOficinas();
    }
  }, [filters.codigoRegion])

  const handleFilterChange = (key: keyof QueryParams, value: any) => {
    let processedValue = value

    if (key === "limit") {
      const numValue = parseInt(value)
      processedValue = !isNaN(numValue) && numValue > 0 ? numValue : 10
    }

    setFilters((prev: QueryParams) => {

      if (key === "codigoRegion") {
        processedValue = value ? parseInt(value) : undefined 
      }
      const newFilters = {
        ...prev,
        [key]: processedValue,
        page: 1,
      };

      if (key === "codigoRegion") {
        newFilters.oficinaUUID = undefined;
      }

      return newFilters;
    })
  }

  const handleResetFilters = () => {
    const defaultFilters: QueryParams = {
      email: "",
      nombre: "",
      apellido1: "",
      apellido2: "",
      rut: "",
      oficinaUUID: undefined,
      codigoRegion: undefined,
      deleted: false,
      page: 1,
      limit: 10,
      details: true,
      paginate: true,
    };
    setFilters(defaultFilters);
    // Pasar los filtros limpios directamente para evitar problemas de sincronización del estado
    loadUsers(defaultFilters);
  }


  const handleSearch = () => {
    loadUsers();
  };


  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));

  };

  const handleCreateUser = (user: any) => {
    setConfirmDialog({
      isOpen: true,
      title: "Crear Usuario",
      message: `¿Está seguro que desea crear el usuario ${user?.persona?.nombres ?? ''}
       ${user?.persona?.apellido1 ?? ''} ${user?.persona?.apellido2 ?? ''}, con el correo ${user.persona?.email ?? ''}?`,
      onConfirm: () => handleCreateUserSubmit(user),
      variant: "default",
    });
  } 

  const handleCreateUserSubmit = async (user: any) => {
    const email = user?.persona?.email;
    await createUser(email || "");
    loadUsers();
    setSelectedUsers([]);
  };

  const handleViewUser = (email: string) => {
    router.push(`/funcionarios-sag/detalle?email=${email}`);
  }

  const handleEditUser = (user: any) => {
    setEditingUser(user);
    setShowUserForm(true);
  };

  const handleUserSubmit = (user: any) => {
    loadUsers();
    setSelectedUsers([]);
  };

  const handleToggleActive = (user: any) => {
      setConfirmDialog({
      isOpen: true,
      title: `${user.activo ? "Desactivar" : "Activar"} Usuario`,
      message: `¿Está seguro que desea ${user.activo ? "desactivar" : "activar"} al usuario ${user?.persona?.nombres} ${user?.persona?.apellido1}?`,
      onConfirm: async () => {
        setLoadingUsers((prev) => new Set(prev).add(user.localId));
        try {
          const result = await toggleUserActive(user.localId);
          setSelectedUsers([]);
          setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        } catch (error) {
          addToast({
            title: "Error",
            description: `Error al ${user.activo ? "desactivar" : "activar"} el usuario.`,
            variant: "destructive",
          })
          setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        } finally {
          setLoadingUsers((prev) => {
            const newSet = new Set(prev);
            newSet.delete(user.localId);
            return newSet;
          })
          await loadUsers();
        }
      },
      variant: user.active ? "destructive" : "default",
    });
  };

  
  const columns: Column<any>[] = [

    {
      key: "nombre",
      header: "Nombre Completo",
      alwaysShow: true,
      sortable: true,
      cell: (user: any) => (
        <div>
          <p className="font-medium">
            {user.persona?.nombres} {user.persona?.apellido1} {user.persona?.apellido2}
          </p>
        </div>
      ),
    },
    {
      key: "email",
      header: "Email",
      alwaysShow: true,
      sortable: true,
      cell: (user: any) => (
        <div>
          <p className="font-medium">
            {user.persona?.email}
          </p>
        </div>
      ),
    },
    {
      key: "roles",
      header: "Roles",
      hideOn: ["xs", "sm"],
      cell: (user) => (
        <div className="space-y-1">
          { user.roles && user.roles.length === 0 ? (
            <Badge variant="secondary" className="text-xs">
              Sin roles
            </Badge>
          ) : ( user.roles?.slice(0, 2).map((role:any) => (
              <Badge key={role.id} variant="secondary" className="text-xs">
                {role.nombre}
              </Badge>
            )))}
            {user.roles && user.roles.length > 2 && (
              <Badge variant="outline" className="text-xs">
                +{user.roles.length - 2} más
              </Badge>
            )}
          
          
        </div>
      ),
    },
    {
      key: "active",
      header: "Estado",
      hideOn: ["xs"],
      cell: (user) => (
        <Badge variant={user.activo ? "default" : "destructive"} className="text-white">
          {user.activo ? "Activo" : "Inactivo"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Acciones",
      alwaysShow: true,
      cell: (user) => (
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleViewUser(user.persona?.email)}
            className="h-8 w-8 p-0"
            title="Ver detalles del usuario"
          >
            <Eye className="h-4 w-4" />
          </Button>
          {
            user.existeEnLocal ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEditUser(user)}
                  className="h-8 w-8 p-0"
                  title="Editar usuario"
                >
                  <Edit className="h-4 w-4" />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleToggleActive(user)}
                  className="h-8 w-8 p-0"
                  title={user.activo ? "Desactivar usuario" : "Activar usuario"}
                  disabled={loadingUsers.has(user.localId)}
                >
                  {loadingUsers.has(user.localId) ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    user.activo ? (
                      <PowerOff className="h-4 w-4" />
                    ) : (
                      <Power className="h-4 w-4" />
                    )
                  )}
                </Button>
              </>
            ) 
            : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCreateUser(user)}
                className="h-8 w-8 p-0"
                title="Crear usuario"
              >
                <Plus className="h-4 w-4" />
              </Button>
            )
          }
          
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#004925" }}>
            Gestión de Usuarios
          </h1>
          <p className="text-gray-600 dark:text-gray-400">Administra los usuarios del sistema</p>
        </div>

      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border space-y-4">
        <div className="flex flex-col gap-4">
          {/* Search Filters Row */}

          <div className="flex flex-col md:flex-row gap-2">
            <Input
              placeholder="Buscar por nombre..."
              value={filters.nombre || ""}
              onChange={(e) => handleFilterChange("nombre", e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1"
            />
            <Input
              placeholder="Buscar por primer apellido..."
              value={filters.apellido1 || ""}
              onChange={(e) => handleFilterChange("apellido1", e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1"
            />
            <Input
              placeholder="Buscar por segundo apellido..."
              value={filters.apellido2 || ""}
              onChange={(e) => handleFilterChange("apellido2", e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1"
            />            
          </div>

          {/* Other Filters Row */}
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              placeholder="Buscar por RUT..."
              value={filters.rut || ""}
              onChange={(e) => handleFilterChange("rut", e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1"
              disabled={true}
            />
            <Input
              placeholder="Buscar por email..."
              value={filters.email || ""}
              onChange={(e) => handleFilterChange("email", e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1"
            />
            
          </div>

          <div className="flex flex-col md:flex-row gap-2">
            <Select
              value={filters.codigoRegion || ""}
              onChange={(e) =>
                handleFilterChange("codigoRegion", e.target.value || undefined)
              }
              disabled={cargandoRegiones}
              >
              {cargandoRegiones 
                ? <option value="">Cargando regiones...</option> 
                : <option value="">Todas las regiones</option>}
                {regions.map((region) => (
                  <option key={region.codigoRegion} value={parseInt(region.codigoRegion)}>
                    {region.nombreRegion} ({region.abreviaturaRegion})
                  </option>
                ))}
            </Select>

            <Select
              value={filters.oficinaUUID || ""}
              onChange={(e) =>
                handleFilterChange("oficinaUUID", e.target.value || undefined)
              }
              disabled={true}
            >
                {isFiltroHabilitado  // cambiar por cargandoOficinas para habilitar el filtro 
                ? <option value="">Todas las oficinas...</option> // cambiar texto por cargando oficinas 
                : <option value="">Todas las oficinas</option>}
                {oficinas.map((oficina) => (
                  <option key={oficina.uuid} value={oficina.uuid}>
                    {oficina.nombre}
                  </option>
                ))}
            </Select>
          </div>
        <p className="text-red-500 text-xs italic">Filtros RUT y Oficina sectorial deshabilitados temporalmente.</p>

          <div className="flex items-end justify-end gap-2">
            <Button onClick={handleResetFilters} variant="outline" className="shrink-0" disabled={cargandoRegiones || cargandoOficinas || loading}>
              <span className="ml-1 mr-1">Limpiar</span><RefreshCcw className="h-4 w-4" />
            </Button>
            <Button onClick={handleSearch} variant="default" className="shrink-0" disabled={cargandoRegiones || cargandoOficinas || loading}>
              {loading
              ? <><Loader2 className="h-4 w-4 animate-spin" /><span className="ml-1 mr-1">Buscando...</span></>:<span className="ml-1 mr-1">Buscar</span>}
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </div>

      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="p-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            
          </div>
          
        </div>

        <DataTable
          columns={columns}
          data={users}
          loading={loading}
          searchable={false}
          totalItems={pagination.totalItems}
          currentPage={pagination.currentPage}
          pageSize={filters.limit || 10}
          onPageChange={handlePageChange}
          onPageSizeChange={(size) => handleFilterChange("limit", size)}
        />
      </div>

      {/* User Form Dialog */}
      <FuncionarioForm
        user={editingUser}
        isOpen={showUserForm}
        onClose={() => setShowUserForm(false)}
        onSubmit={handleUserSubmit}
      />

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        open={confirmDialog.isOpen}
        onClose={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={
          <div className="space-y-2">
            <p>
              {confirmDialog.message 
              ? confirmDialog.message
              : "¿Está seguro de que desea cambiar el estado del usuario?"}
              <strong>{confirmDialog.userName}</strong>
            </p>
            <p className="text-sm text-muted-foreground">
              Esta acción se puede deshacer.
            </p>
          </div>
        }
        confirmVariant={confirmDialog.variant}
        icon={<AlertTriangle className="h-5 w-5 text-destructive" />}
      />

    </div>
  );
}

