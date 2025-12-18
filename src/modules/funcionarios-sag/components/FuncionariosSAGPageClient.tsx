"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/global/components/ui/Button";
import { Input } from "@/global/components/ui/Input";
import { Select } from "@/global/components/ui/Select";
import { DataTable, Column } from "@/global/components/ui/DataTables";
import { Badge } from "@/global/components/ui/Badge";
import { Checkbox } from "@/global/components/ui/Checkbox";
import ConfirmationDialog from "@/global/components/ui/ConfirmationDialog";
import {
  QueryParams,
} from "../types";


import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Power,
  PowerOff,
  Users,
  Download,
  AlertTriangle,
} from "lucide-react";

import { Dialog, DialogContent } from "@/global/components/ui/Dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createUser, getFuncionariosSAG, getRegions, toggleUserActive } from "../actions/usuarios";
import FuncionarioForm from "./FuncionarioForm";
import { getOficinas } from "../actions/oficinas";

export function FuncionariosSAGPageClient() {
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchNombre, setSearchNombre] = useState("");
  const [searchApellido1, setSearchApellido1] = useState("");
  const [searchApellido2, setSearchApellido2] = useState("");
  const [searchRut, setSearchRut] = useState("");
  const [searchEmail, setSearchEmail] = useState("");
  const [searchOficinaUUID, setSearchOficinaUUID] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [showUserForm, setShowUserForm] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [editingUser, setEditingUser] = useState<any | undefined>();
  const [roles, setRoles] = useState<any[]>([]);
  const [regions, setRegions] = useState<any[]>([]);
  const [codigoRegion, setCodigoRegion] = useState<number | undefined>();
  const [oficinas, setOficinas] = useState<any[]>([]);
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
    deleted: false,
    page: 1,
    limit: 10,
    details: true,
    email: searchEmail,
    nombre: searchNombre,
    apellido1: searchApellido1,
    apellido2: searchApellido2,
    rut: searchRut,
    oficinaUUID: searchOficinaUUID,
    paginate: true,
    codigoRegion: codigoRegion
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

  // useEffect(() => {
  //   console.log("🔄 Filters changed, reloading users:", filters);
  //   loadUsers();
  //   // loadProfiles();
  //   loadRoles();
  //   loadRegions();
  //   loadOficinas();
  // }, [filters]);

  useEffect(() => {
    loadUsers();
    loadRegions();
    loadOficinas();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await getFuncionariosSAG(filters);
      setUsers(response.data);
      setPagination({
        currentPage: response.meta.currentPage,
        totalPages: response.meta.lastPage,
        totalItems: response.meta.total,
        perPage: response.meta.perPage,
      });
    } catch (error) {
      console.error("Error loading users:", error); // Log added for debugging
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
      console.error("Error loading regions:", error); // Log added for debugging
    }
  };

  const loadOficinas = async () => {
    try {
      const response = await getOficinas({ codigoRegion });
      if (response.success) {
        setOficinas(response.data);
      }
    } catch (error) {
      console.error("Error loading oficinas:", error);
    }
};

useEffect(() => {
  loadOficinas();
}, [codigoRegion])



  const handleSearch = () => {
    setIsSearching(true);
    setFilters({
      ...filters,
      email: searchEmail.trim() || undefined,
      nombre: searchNombre.trim() || undefined,
      apellido1: searchApellido1.trim() || undefined,
      apellido2: searchApellido2.trim() || undefined,
      rut: searchRut.trim() || undefined,
      page: 1,
      oficinaUUID: searchOficinaUUID.trim() || undefined,
      codigoRegion: codigoRegion ? codigoRegion : undefined,
    })

    loadUsers();
    setIsSearching(false);
  };

  useEffect(() => {
    console.log("codigoRegion", codigoRegion)
  }, [codigoRegion])

  const handleFilterChange = (key: keyof QueryParams, value: any) => {
    // Validar el valor de limit
    let processedValue = value;
    if (key === "limit") {
      const numValue = Number(value);
      processedValue = !isNaN(numValue) && numValue > 0 ? numValue : 10;
    }

    if (key === "codigoRegion") {
      setCodigoRegion(processedValue)
      // setSearchOficinaUUID("")
      setFilters((prev: any) => ({
        ...prev,
        oficinaUUID: "",
      }))
    }

    setFilters((prev) => ({
      ...prev,
      [key]: processedValue,
      page: 1,
    }))
    setSelectedUsers([]);
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));

  };

  const handleUserSelect = (userId: number) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  };

  
  const handleCreateUser = (user: any) => {
    setConfirmDialog({
      isOpen: true,
      title: "Crear Usuario",
      message: `¿Está seguro que desea crear el usuario ${user?.persona?.nombres ?? ''}
       ${user?.persona?.apellido1 ?? ''} ${user?.persona?.apellido2 ?? ''}, con el correo ${user.persona?.email ?? ''}`,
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
    console.log("USER to toggle:", user)
    setConfirmDialog({
      isOpen: true,
      title: `${user.activo ? "Desactivar" : "Activar"} Usuario`,
      message: `¿Está seguro que desea ${user.active ? "desactivar" : "activar"} al usuario ${user.nombre} ${user.primerApellido}?`,
      onConfirm: async () => {
        try {
          const result = await toggleUserActive(user.localId);
          // Refresh the user list to reflect the change
          await loadUsers();
          setSelectedUsers([]);
          setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        } catch (error) {
          console.error("Error toggling user:", error);
          alert(
            `Error al ${user.activo ? "desactivar" : "activar"} el usuario: ${error?.message || "Error desconocido"}`,
          );
          setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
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
          <p className="text-sm text-gray-500">{user.email}</p>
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
          ) : ( user.roles?.slice(0, 2).map((role) => (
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
                >
                  {user.activo ? (
                    <PowerOff className="h-4 w-4" />
                  ) : (
                    <Power className="h-4 w-4" />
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
          <p className="text-gray-600">Administra los usuarios del sistema</p>
        </div>

      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border space-y-4">
        <div className="flex flex-col gap-4">
          {/* Search Filters Row */}
          <div className="flex flex-col md:flex-row gap-2">
            <Input
              placeholder="Buscar por nombre..."
              value={searchNombre}
              onChange={(e) => setSearchNombre(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1"
            />
            <Input
              placeholder="Buscar por primer apellido..."
              value={searchApellido1}
              onChange={(e) => setSearchApellido1(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1"
            />
            <Input
              placeholder="Buscar por segundo apellido..."
              value={searchApellido2}
              onChange={(e) => setSearchApellido2(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1"
            />            
            <Button onClick={handleSearch} variant="outline" className="shrink-0">
              <Search className="h-4 w-4" />
            </Button>
          </div>

          {/* Other Filters Row */}
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              placeholder="Buscar por RUT..."
              value={searchRut}
              onChange={(e) => setSearchRut(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1"
            />
            <Input
              placeholder="Buscar por email..."
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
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
              options={[
                { value: "", label: "Todas las regiones" },
                ...regions.map((region) => ({
                  value: region.codigoRegion,
                  label: `${region.nombreRegion} (${region.abreviaturaRegion})`,
                })),
              ]}
            />
            <Select
              value={filters.oficinaUUID || ""}
              onChange={(e) =>
                handleFilterChange("oficinaUUID", e.target.value || undefined)
              }
              options={[
                { value: "", label: "Todas las oficinas" },
                ...oficinas.map((oficina) => ({
                  value: oficina.uuid,
                  label: oficina.nombre,
                })),
              ]}
            />
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedUsers.length > 0 && (
          <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg border">
            <Users className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-900">
              {selectedUsers.length} usuario(s) seleccionado(s)
            </span>
            <div className="flex gap-2 ml-auto">
              <Button
                size="sm"
                variant="outline"
                // onClick={() => handleBulkAction("activate")}
              >
                Activar
              </Button>
              <Button
                size="sm"
                variant="outline"
                // onClick={() => handleBulkAction("deactivate")}
              >
                Desactivar
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="outline">
                    Más acciones
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem
                    // onClick={() => handleBulkAction("updateRegion")}
                  >
                    Cambiar región
                  </DropdownMenuItem>
                  {/* <DropdownMenuItem
                    // onClick={() => handleBulkAction("updateResolution")}
                  >
                    Actualizar resolución
                  </DropdownMenuItem> */}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        )}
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
        // onSubmit={() => {}}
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
              <strong>{confirmDialog.userName}</strong>?
            </p>
            <p className="text-sm text-muted-foreground">
              Esta acción se puede deshacer.
            </p>
          </div>
        }
        confirmVariant={confirmDialog.variant}
        icon={<AlertTriangle className="h-5 w-5 text-destructive" />}
      />

      {/* Bulk Action Dialogs */}
      {bulkActionData.action === "updateRegion" && (
        <Dialog
          open={true}
          onClose={() => setBulkActionData({ action: "" })}
          maxWidth="md"
          height="auto"
          centerVertically={true}
        >
          <DialogContent>
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Actualizar Región</h3>
              <p className="text-sm text-gray-600">
                Se actualizará la región de {selectedUsers.length} usuario(s)
                seleccionado(s)
              </p>
              <Select
                value={bulkActionData.data?.codigoRegion || ""}
                onChange={(e) => {
                  const codigoRegion = e.target.value;
                  console.log("codigoRegion", codigoRegion);


                }}
                
              >
                <option value="">Seleccionar nueva región</option>

              </Select>
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setBulkActionData({ action: "" })}
                >
                  Cancelar
                </Button>
                <Button

                  disabled={!bulkActionData.data?.codigoRegion}
                >
                  Confirmar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {bulkActionData.action === "updateResolution" && (
        <Dialog
          open={true}
          onClose={() => setBulkActionData({ action: "" })}
          maxWidth="md"
          height="auto"
          centerVertically={true}
        >
          <DialogContent>
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Actualizar Resolución</h3>
              <p className="text-sm text-gray-600">
                Se actualizará la resolución de {selectedUsers.length}{" "}
                usuario(s) seleccionado(s)
              </p>
              <Input
                placeholder="Número de resolución"
                value={bulkActionData.data?.numeroResolucion || ""}
                onChange={(e) => {
                  setBulkActionData({
                    action: "updateResolution",
                    data: { numeroResolucion: e.target.value },
                  });
                }}
              />
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setBulkActionData({ action: "" })}
                >
                  Cancelar
                </Button>

              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

