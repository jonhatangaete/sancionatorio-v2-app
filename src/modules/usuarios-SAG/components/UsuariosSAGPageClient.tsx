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
  User,
  UsersResponse,
  QueryParams,
  Profile,
  BulkUpdateRequest,
  Region,
  UserSAG,
} from "../types";
// import userService from "../services/userService";
// import { profileService } from "../../perfiles/services/profileService";
import UserForm from "./UserForm";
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
import { bulkUpdateUsers, deleteUser, exportToCSV, exportToExcel, exportToPDF, getRegions, getRoles, getUsers, toggleUserActive } from "../actions/usuarios";
import { getOficinas, Oficina, OficinasResponse } from "../actions/oficinas";

export function UsuariosSAGPageClient() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchNombre, setSearchNombre] = useState("");
  const [searchRut, setSearchRut] = useState("");
  const [searchEmail, setSearchEmail] = useState("");
  const [searchOficinaUUID, setSearchOficinaUUID] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | UserSAG | undefined>();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [oficinas, setOficinas] = useState<Oficina[]>([]);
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
    active: true,
    deleted: false,
    page: 1,
    limit: 10,
    details: true,
    email: searchEmail,
    nombre: searchNombre,
    rut: searchRut,
    oficinaUUID: searchOficinaUUID,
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
    loadRoles();
    loadRegions();
    loadOficinas();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      console.log(filters)
      const response = await getUsers(filters);
      console.log("Users loaded successfully:", response); // Log added for debugging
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

  const loadRoles = async () => {
    try {
      console.log("Loading roles..."); // Log added for debugging
      const response = await getRoles();
      console.log("Roles loaded successfully:", response.data); // Log added for debugging
      setRoles(response.data);
    } catch (error) {
      console.error("Error loading roles:", error); // Log added for debugging
    }
  }

  const loadOficinas = async () => {
      try {
        const response = await getOficinas();
        if (response.success) {
          setOficinas(response.data);
        }
      } catch (error) {
        console.error("Error loading oficinas:", error);
      }
  };

  // const loadProfiles = async () => {
  //   try {
  //     console.log("Loading profiles..."); // Log added for debugging
  //     const response = await profileService.getProfiles({ activo: true });
  //     console.log("Profiles loaded successfully:", response.data); // Log added for debugging
  //     setProfiles(response.data);
  //   } catch (error) {
  //     console.error("Error loading profiles:", error); // Log added for debugging
  //   }
  // };

  const loadRegions = async () => {
    try {
      console.log("Loading regions..."); // Log added for debugging
      const response = await getRegions();
      console.log("Regions loaded successfully:", response.data); // Log added for debugging
      setRegions(response.data);
    } catch (error) {
      console.error("Error loading regions:", error); // Log added for debugging
    }
  };

  const handleSearch = () => {
    setFilters({
      ...filters,
      email: searchEmail.trim() || undefined,
      nombre: searchNombre.trim() || undefined,
      rut: searchRut.trim() || undefined,
      page: 1,
      oficinaUUID: searchOficinaUUID.trim() || undefined,
    })

    loadUsers();
  };

  const handleFilterChange = (key: keyof QueryParams, value: any) => {
    console.log(`🔄 Filter change: ${key} = ${value}`);

    // Validar el valor de limit
    let processedValue = value;
    if (key === "limit") {
      const numValue = Number(value);
      processedValue = !isNaN(numValue) && numValue > 0 ? numValue : 10;
      console.log(`🔄 Processed limit value: ${processedValue}`);
    }

    const newFilters = {
      ...filters,
      [key]: processedValue,
      page: 1,
    };
    console.log("🔄 New filters state:", newFilters);
    setFilters(newFilters);
    // Clear selected users when filters change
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

  // const handleExportToExcel = async () => {
  //   try {
  //     console.log("📊 Exporting users to Excel...");
  //     const blob = await exportToExcel(filters);

  //     // Crear URL del blob y descargar
  //     const url = window.URL.createObjectURL(blob);
  //     const link = document.createElement("a");
  //     link.href = url;
  //     link.download = `usuarios_${new Date().toISOString().split("T")[0]}.xlsx`;
  //     document.body.appendChild(link);
  //     link.click();
  //     document.body.removeChild(link);
  //     window.URL.revokeObjectURL(url);

  //     console.log("✅ Excel exported successfully");
  //   } catch (error) {
  //     console.error("❌ Error exporting to Excel:", error);
  //     alert("Error al exportar a Excel: " + error.message);
  //   }
  // };

  // const handleExportToCSV = async () => {
  //   try {
  //     console.log("📊 Exporting users to CSV...");
  //     const blob = await exportToCSV(filters);

  //     // Crear URL del blob y descargar
  //     const url = window.URL.createObjectURL(blob);
  //     const link = document.createElement("a");
  //     link.href = url;
  //     link.download = `usuarios_${new Date().toISOString().split("T")[0]}.csv`;
  //     document.body.appendChild(link);
  //     link.click();
  //     document.body.removeChild(link);
  //     window.URL.revokeObjectURL(url);

  //     console.log("✅ CSV exported successfully");
  //   } catch (error) {
  //     console.error("❌ Error exporting to CSV:", error);
  //     alert("Error al exportar a CSV: " + error.message);
  //   }
  // };

  // const handleExportToPDF = async () => {
  //   try {
  //     console.log("📊 Exporting users to PDF...");
  //     const blob = await exportToPDF(filters); // Assuming this new service method exists

  //     // Crear URL del blob y descargar
  //     const url = window.URL.createObjectURL(blob);
  //     const link = document.createElement("a");
  //     link.href = url;
  //     link.download = `usuarios_${new Date().toISOString().split("T")[0]}.pdf`;
  //     document.body.appendChild(link);
  //     link.click();
  //     document.body.removeChild(link);
  //     window.URL.revokeObjectURL(url);

  //     console.log("✅ PDF exported successfully");
  //   } catch (error) {
  //     console.error("❌ Error exporting to PDF:", error);
  //     alert("Error al exportar a PDF: " + error.message);
  //   }
  // };

  const handleSelectAll = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map((user) => user.id));
    }
  };

  const handleCreateUser = () => {
    setEditingUser(undefined);
    setShowUserForm(true);
  };

  const handleViewUser = (userId: number) => {
    router.push(`/usuarios-SAG/${userId}`);
  }

  const handleEditUser = (user: User| UserSAG) => {
    setEditingUser(user);
    setShowUserForm(true);
  };

  const handleUserSubmit = (user: User) => {
    console.log("User submitted:", user); // Log added for debugging
    loadUsers();
    setSelectedUsers([]);
  };

  const handleToggleActive = (user: User) => {
    console.log("USER to toggle:", user)
    setConfirmDialog({
      isOpen: true,
      title: `${user.active ? "Desactivar" : "Activar"} Usuario`,
      message: `¿Está seguro que desea ${user.active ? "desactivar" : "activar"} al usuario ${user.nombre} ${user.primerApellido}?`,
      onConfirm: async () => {
        try {
          const result = await toggleUserActive(user.id);
          // Refresh the user list to reflect the change
          await loadUsers();
          setSelectedUsers([]);
          setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        } catch (error) {
          console.error("Error toggling user:", error);
          alert(
            `Error al ${user.active ? "desactivar" : "activar"} el usuario: ${error?.message || "Error desconocido"}`,
          );
          setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
        }
      },
      variant: user.active ? "destructive" : "default",
    });
  };

  const handleDeleteUser = (user: User) => {
    setConfirmDialog({
      isOpen: true,
      title: "Confirmar eliminación de usuario",
      userName: `${user.nombre} ${user.primerApellido}`,
      onConfirm: async () => {
        try {
          await deleteUser(user.id);
          console.log(`User ${user.id} deleted.`); // Log added for debugging
          loadUsers();
        } catch (error) {
          console.error("Error deleting user:", error); // Log added for debugging
        }
      },
      variant: "destructive",
    });
  };

  const handleBulkAction = (action: string) => {
    if (selectedUsers.length === 0) {
      alert("Debe seleccionar al menos un usuario");
      return;
    }

    switch (action) {
      case "activate":
        setConfirmDialog({
          isOpen: true,
          title: "Activar Usuarios",
          message: `¿Está seguro que desea activar ${selectedUsers.length} usuario(s)?`,
          onConfirm: () =>
            executeBulkAction({ userIds: selectedUsers, action: "activate" }),
        });
        break;
      case "deactivate":
        setConfirmDialog({
          isOpen: true,
          title: "Desactivar Usuarios",
          message: `¿Está seguro que desea desactivar ${selectedUsers.length} usuario(s)?`,
          onConfirm: () =>
            executeBulkAction({ userIds: selectedUsers, action: "deactivate" }),
          variant: "destructive",
        });
        break;
      case "updateRegion":
        setBulkActionData({ action: "updateRegion" });
        break;
      // case "updateResolution":
      //   setBulkActionData({ action: "updateResolution" });
      //   break;
    }
  };

  const executeBulkAction = async (request: BulkUpdateRequest) => {
    try {
      console.log("Executing bulk action:", request); // Log added for debugging
      await bulkUpdateUsers(request);
      console.log("Bulk action executed successfully."); // Log added for debugging
      loadUsers();
      setSelectedUsers([]);
      setBulkActionData({ action: "" });
    } catch (error) {
      console.error("Error executing bulk action:", error); // Log added for debugging
    }
  };

  const columns: Column<UserSAG>[] = [
    {
      key: "select",
      header: "",
      alwaysShow: true,
      cell: (user) => (
        <Checkbox
          checked={selectedUsers.includes(user.id)}
          onChange={() => handleUserSelect(user.id)}
        />
      ),
    },
    {
      key: "nombre",
      header: "Nombre Completo",
      alwaysShow: true,
      sortable: true,
      cell: (user) => (
        <div>
          <p className="font-medium">
            {user.fullName} {user.firstSurname} {user.secondSurname}
          </p>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>
      ),
    },
    // {
    //   key: "region",
    //   header: "Región",
    //   hideOn: ["xs"],
    //   cell: (user) => (
    //     <div>
    //       <p className="text-sm">{user.nombreRegion}</p>
    //       {user.oficinaSectorial && (
    //         <p className="text-xs text-gray-500">{user.oficinaSectorial}</p>
    //       )}
    //     </div>
    //   ),
    // },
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
        <Badge variant={user.active ? "default" : "destructive"} className="text-white">
          {user.active ? "Activo" : "Inactivo"}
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
            onClick={() => handleViewUser(user.id)}
            className="h-8 w-8 p-0"
            title="Ver detalles del usuario"
          >
            <Eye className="h-4 w-4" />
          </Button>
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
            title={user.active ? "Desactivar usuario" : "Activar usuario"}
          >
            {user.active ? (
              <PowerOff className="h-4 w-4" />
            ) : (
              <Power className="h-4 w-4" />
            )}
          </Button>
          {/* <Button
            variant="outline"
            size="sm"
            onClick={() => handleDeleteUser(user)}
            className="h-8 w-8 p-0"
            title="Eliminar usuario"
          >
            <Trash2 className="h-4 w-4" />
          </Button> */}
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
        <Button onClick={handleCreateUser}>
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Usuario
        </Button>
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
            <Button onClick={handleSearch} variant="outline" className="shrink-0">
              <Search className="h-4 w-4" />
            </Button>
          </div>

          {/* Other Filters Row */}
          <div className="flex flex-col sm:flex-row gap-2">
            {/* <Select
              value={filters.perfilId?.toString() || ""}
              onChange={(value) =>
                handleFilterChange(
                  "perfilId",
                  value ? parseInt(value) : undefined,
                )
              }
              options={[
                { value: "", label: "Todos los perfiles" },
                ...profiles.map((profile) => ({
                  value: profile.id.toString(),
                  label: profile.nombre,
                })),
              ]}
            /> */}
            <Select
              value={filters.rolId?.toString() || ""}
              onChange={(e) =>
                handleFilterChange(
                  "rolId",
                  e.target.value ? parseInt(e.target.value) : undefined,
                )
              }
              options={[
                { value: "", label: "Todos los perfiles" },
                ...roles.map((rol) => ({
                  value: rol.id.toString(),
                  label: rol.nombre,
                })),
              ]}
            />

            <Select
              value={filters.region || ""}
              onChange={(e) =>
                handleFilterChange("region", e.target.value || undefined)
              }
              options={[
                { value: "", label: "Todas las regiones" },
                ...regions.map((region) => ({
                  value: region.nombreRegion,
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

            <Select
              value={
                filters.active === undefined ? "all" : filters.active.toString()
              }
              onChange={(e) => {
                handleFilterChange(
                  "active",
                  e.target.value === "all" ? undefined : e.target.value === "true",
                );
              }}
              options={[
                { value: "true", label: "Activos" },
                { value: "false", label: "Inactivos" },
                { value: "all", label: "Todos" },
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
                onClick={() => handleBulkAction("activate")}
              >
                Activar
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleBulkAction("deactivate")}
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
                    onClick={() => handleBulkAction("updateRegion")}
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
            <Checkbox
              checked={
                selectedUsers.length === users.length && users.length > 0
              }
              onChange={handleSelectAll}
            />
            <span className="text-sm font-medium">
              Seleccionar todos ({users.length})
            </span>
          </div>
          {/* <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={handleExportToExcel}>
                Exportar a Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportToCSV}>
                Exportar a CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportToPDF}>
                Exportar a PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu> */}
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
      <UserForm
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
              ¿Está seguro de que desea cambiar el estado del usuario{" "}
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

                  const region = regions.find((region) => region.codigoRegion === codigoRegion);
                  
                  if (region) {
                    setBulkActionData({
                      action: "updateRegion",
                      data: {
                        codigoRegion,
                        nombreRegion: region.nombreRegion,
                      },
                    });
                  }
                }}
                
              >
                <option value="">Seleccionar nueva región</option>
                {
                  regions.map((region) => (
                  <option key={region.codigoRegion} value={region.codigoRegion}>
                    {region.nombreRegion} ({region.abreviaturaRegion})
                  </option>
                ))
                }
              </Select>
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setBulkActionData({ action: "" })}
                >
                  Cancelar
                </Button>
                <Button
                  onClick={() => {
                    if (bulkActionData.data?.codigoRegion) {
                      executeBulkAction({
                        userIds: selectedUsers,
                        action: "updateRegion",
                        data: bulkActionData.data,
                      });
                    }
                  }}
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
                {/* <Button
                  onClick={() => {
                    if (bulkActionData.data?.numeroResolucion?.trim()) {
                      executeBulkAction({
                        userIds: selectedUsers,
                        action: "updateResolution",
                        data: {
                          numeroResolucion:
                            bulkActionData.data.numeroResolucion.trim(),
                        },
                      });
                    }
                  }}
                  disabled={!bulkActionData.data?.numeroResolucion?.trim()}
                >
                  Confirmar
                </Button> */}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
