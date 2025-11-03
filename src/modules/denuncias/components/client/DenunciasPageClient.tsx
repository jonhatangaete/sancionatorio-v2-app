"use client";

import React, { useState, useEffect } from "react";
// import {
//   getRoles,
//   createRol,
//   updateRol,
//   deleteRol,
//   Rol,
//   RolesFilters,
// } from "../../actions/roles";
import { Button } from "@/global/components/ui/Button";
// import {
//   Table,
//   TableHeader,
//   TableBody,
//   TableHead,
//   TableRow,
//   TableCell,
// } from "@/global/components/ui/Table";
// import { Badge } from "@/global/components/ui/Badge";
import { Alert, AlertDescription } from "@/global/components/ui/Alert";
import { ConfirmationDialog } from "@/global/components/ui/ConfirmationDialog";
import { Input } from "@/global/components/ui/Input";
import { Select } from "@/global/components/ui/Select";
import { DatosDenunciaForm } from "./DatosDenunciaForm";
// import {
//   Pencil,
//   Trash2,
//   Plus,
//   RefreshCw,
//   Search,
//   Shield,
//   ChevronLeft,
//   ChevronRight,
// } from "lucide-react";
// import { RolFormDialog } from "./RolFormDialog";
// import { PermisosRolDialog } from "./PermisosRolDialog";
import { useToast } from "@/global/components/ui/Toast";
import { DatosDenunciadoForm } from "./DatosDenunciadoForm";
import { DatosRetencionesList } from "./DatosRetencionesList";

export function DenunciasPageClient() {
  // const [roles, setRoles] = useState<Rol[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // const [selectedRol, setSelectedRol] = useState<Rol | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isPermisosOpen, setIsPermisosOpen] = useState(false);
  // const [rolToDelete, setRolToDelete] = useState<Rol | null>(null);
  // const [rolForPermisos, setRolForPermisos] = useState<Rol | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const { addToast } = useToast();

  // Estados para paginación y filtros
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRoles, setTotalRoles] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [formView, setFormView] = useState<string>("denuncia");
  // const [filters, setFilters] = useState<RolesFilters>({
  //   nombre: "",
  //   activo: undefined,
  //   sort: "_nombre_asc_",
  // });

  // Estados para filtros temporales (antes de aplicar la búsqueda)
  // const [tempFilters, setTempFilters] = useState<RolesFilters>({
  //   nombre: "",
  //   activo: undefined,
  //   sort: "_nombre_asc_",
  // });

  // Efecto para cargar roles cuando cambian las dependencias (solo paginación)
  // useEffect(() => {
  //   loadRoles();
  // }, [currentPage, pageSize]);

  // const loadRoles = async (customFilters?: RolesFilters) => {
  //   const filtersToUse = customFilters || filters;

  //   try {
  //     setLoading(true);
  //     setError(null);

  //     const response = await getRoles({
  //       page: currentPage,
  //       limit: pageSize,
  //       ...filtersToUse,
  //     });

  //     setRoles(response.data || []);
  //     if (response.meta) {
  //       setTotalPages(response.meta.totalPages || 1);
  //       setTotalRoles(response.meta.total || 0);
  //     } else {
  //       // Fallback si no hay meta
  //       setTotalPages(1);
  //       setTotalRoles(response.data?.length || 0);
  //     }
  //   } catch (err) {
  //     setError("Error de conexión al cargar los roles");
  //     console.error("Error loading roles:", err);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // const handleCreateRol = () => {
  //   setSelectedRol(null);
  //   setIsFormOpen(true);
  // };

  // const handleEditRol = (rol: Rol) => {
  //   setSelectedRol(rol);
  //   setIsFormOpen(true);
  // };

  // const handleDeleteRol = (rol: Rol) => {
  //   setRolToDelete(rol);
  //   setIsConfirmOpen(true);
  // };

  // const handleManagePermisos = (rol: Rol) => {
  //   setRolForPermisos(rol);
  //   setIsPermisosOpen(true);
  // };

  // const handleFormSubmit = async (data: {
  //   nombre: string;
  //   descripcion: string;
  //   activo: boolean;
  // }) => {
  //   try {
  //     setActionLoading(selectedRol?.id || 0);

  //     if (selectedRol) {
  //       await updateRol(selectedRol.id, data);
  //     } else {
  //       await createRol(data);
  //     }

  //     setIsFormOpen(false);
  //     await loadRoles();
  //   } catch (err) {
  //     console.error("Error saving rol:", err);
  //   } finally {
  //     setActionLoading(null);
  //   }
  // };

  // const confirmDelete = async () => {
  //   if (!rolToDelete) return;

  //   try {
  //     setActionLoading(rolToDelete.id);
  //     await deleteRol(rolToDelete.id);

  //     // Mostrar mensaje de éxito
  //     addToast({
  //       title: "Rol eliminado",
  //       description: `El rol "${rolToDelete.nombre}" ha sido eliminado exitosamente.`,
  //       variant: "success",
  //     });

  //     await loadRoles();
  //     setIsConfirmOpen(false);
  //     setRolToDelete(null);
  //   } catch (err) {
  //     console.error("Error deleting rol:", err);

  //     // Mostrar mensaje de error
  //     addToast({
  //       title: "Error al eliminar",
  //       description: "No se pudo eliminar el rol. Inténtalo de nuevo.",
  //       variant: "destructive",
  //     });
  //   } finally {
  //     setActionLoading(null);
  //   }
  // };

  // const handleTempFilterChange = (key: keyof RolesFilters, value: any) => {
  //   setTempFilters((prev) => ({ ...prev, [key]: value }));
  // };

  // const handleSearch = () => {
  //   setFilters(tempFilters);
  //   setCurrentPage(1);
  //   // Pasar directamente los tempFilters para evitar problemas de sincronización
  //   loadRoles(tempFilters);
  // };

  // const handleClearFilters = () => {
  //   const defaultFilters = {
  //     nombre: "",
  //     activo: undefined,
  //     sort: "_nombre_asc_",
  //   };

  //   setTempFilters(defaultFilters);
  //   setFilters(defaultFilters);
  //   setCurrentPage(1);

  //   // Pasar directamente los defaultFilters para evitar problemas de sincronización
  //   loadRoles(defaultFilters);
  // };

  // const handlePageChange = (page: number) => {
  //   setCurrentPage(page);
  // };

  // const handlePermisosSuccess = () => {
  //   // Refrescar datos si es necesario
  // };

  // if (loading && currentPage === 1) {
  //   return (
  //     <div className="flex items-center justify-center p-8">
  //       <RefreshCw className="h-6 w-6 animate-spin mr-2" />
  //       <span>Cargando roles...</span>
  //     </div>
  //   );
  // }

  const handleFormView = (form: string) => {
    setFormView(form);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Información de Denuncias</h1>
        </div>
      </div>
      <div className="flex">
        <Button onClick={() => handleFormView("denuncia")}>Denuncia</Button>
        <Button onClick={() => handleFormView("denunciado")}>Denunciado</Button>
        <Button onClick={() => handleFormView("retenciones")}>
          Retenciones
        </Button>
      </div>
      <div className="flex gap-2 space-y-6">
        {formView === "denuncia" && <DatosDenunciaForm />}
        {formView === "denunciado" && <DatosDenunciadoForm />}
        {formView === "retenciones" && <DatosRetencionesList />}

        {/* <DatosDenunciaForm /> */}
      </div>
    </div>
  );
}

{
  /* //   retur?n (
//     <div className="space-y-6">
//       { */
}
{
  /* /* Header
//       <div className="flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold">Gestión de Roles</h1>
//           <p className="text-sm text-muted-foreground">
//             {totalRoles > 0 && */
}
{
  /* // `${totalRoles} rol${totalRoles !== 1 ? "es" : ""} encontrado${totalRoles !== 1 ? "s" : ""}`}
//           </p> */
}
{
  /* //         </div> */
}
//         <div className="flex gap-2">
//           {/* <Button onClick={handleCreateRol} size="sm">
//             <Plus className="h-4 w-4 mr-2" />
//             Nuevo Rol
//           </Button> */}
//         </div>
//       </div>

//       {/* Filters */}
//       <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
//         <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//           <div>
//             <label className="block text-sm font-medium mb-2">
//               Buscar por nombre
//             </label>
//             <div className="relative">
//               {/* <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
//               <Input
//                 placeholder="Nombre del rol..."
//                 value={tempFilters.nombre || ""}
//                 onChange={(e) =>
//                   handleTempFilterChange("nombre", e.target.value)
//                 }
//                 className="pl-10"
//               /> */}
//             </div>
//           </div>

//           <div>
//             <label className="block text-sm font-medium mb-2">Estado</label>
//             {/* <Select
//               value={
//                 tempFilters.activo === undefined
//                   ? "all"
//                   : tempFilters.activo.toString()
//               }
//               onChange={(e) => {
//                 const value = e.target ? e.target.value : e;
//                 handleTempFilterChange(
//                   "activo",
//                   value === "all" ? undefined : value === "true",
//                 );
//               }}
//             >
//               <option value="all">Todos</option>
//               <option value="true">Activos</option>
//               <option value="false">Inactivos</option>
//             </Select> */}
//           </div>

//           <div>
//             <label className="block text-sm font-medium mb-2">
//               Ordenar por
//             </label>
//             {/* <Select
//               value={tempFilters.sort || "_nombre_asc_"}
//               onChange={(e) => {
//                 const value = e.target ? e.target.value : e;
//                 handleTempFilterChange("sort", value);
//               }}
//             >
//               <option value="_nombre_asc_">Nombre A-Z</option>
//               <option value="_nombre_desc_">Nombre Z-A</option>
//               <option value="_created_at_desc_">Más recientes</option>
//               <option value="_created_at_asc_">Más antiguos</option>
//             </Select> */}
//           </div>

//           <div>
//             <label className="block text-sm font-medium mb-2">
//               Elementos por página
//             </label>
//             <Select
//               value={pageSize.toString()}
//               onChange={(e) => {
//                 const value = e.target ? e.target.value : e;
//                 setPageSize(Number(value));
//                 setCurrentPage(1);
//               }}
//             >
//               <option value="5">5</option>
//               <option value="10">10</option>
//               <option value="25">25</option>
//               <option value="50">50</option>
//             </Select>
//           </div>
//         </div>

//         {/* Botones de acción para filtros */}
//         <div className="flex gap-2 justify-end">
//           <Button
//             onClick={handleClearFilters}
//             variant="outline"
//             size="sm"
//             disabled={loading}
//           >
//             Limpiar
//           </Button>
//           <Button onClick={handleSearch} size="sm" disabled={loading}>
//             <Search className="h-4 w-4 mr-2" />
//             Buscar
//           </Button>
//         </div>
//       </div>

//       {/* Error Alert */}
//       {error && (
//         <Alert variant="destructive">
//           <AlertDescription>{error}</AlertDescription>
//         </Alert>
//       )}

//       {/* Roles Table */}
//       <div className="border rounded-lg">
//         <Table>
//           <TableHeader>
//             <TableRow>
//               <TableHead>ID</TableHead>
//               <TableHead>Nombre</TableHead>
//               <TableHead>Descripción</TableHead>
//               <TableHead>Estado</TableHead>
//               <TableHead>Fecha Creación</TableHead>
//               <TableHead className="text-right">Acciones</TableHead>
//             </TableRow>
//           </TableHeader>
//           <TableBody>
//             {loading ? (
//               <TableRow>
//                 <TableCell colSpan={6} className="text-center py-8">
//                   <RefreshCw className="h-4 w-4 animate-spin mx-auto mb-2" />
//                   Cargando...
//                 </TableCell>
//               </TableRow>
//             ) : roles.length === 0 ? (
//               <TableRow>
//                 <TableCell
//                   colSpan={6}
//                   className="text-center py-8 text-muted-foreground"
//                 >
//                   No hay roles que coincidan con los filtros
//                 </TableCell>
//               </TableRow>
//             ) : (
//               roles.map((rol) => (
//                 <TableRow key={rol.id}>
//                   <TableCell>{rol.id}</TableCell>
//                   <TableCell className="font-medium">{rol.nombre}</TableCell>
//                   <TableCell>{rol.descripcion || "-"}</TableCell>
//                   <TableCell>
//                     <Badge variant={rol.activo ? "default" : "secondary"}>
//                       {rol.activo ? "Activo" : "Inactivo"}
//                     </Badge>
//                   </TableCell>
//                   <TableCell>
//                     {new Date(rol.createdAt).toLocaleDateString()}
//                   </TableCell>
//                   <TableCell className="text-right">
//                     <div className="flex gap-2 justify-end">
//                       <Button
//                         onClick={() => handleManagePermisos(rol)}
//                         variant="outline"
//                         size="sm"
//                         disabled={actionLoading === rol.id}
//                         title={
//                           rol.activo
//                             ? "Gestionar Permisos"
//                             : "Ver Permisos (Solo consulta - Rol inactivo)"
//                         }
//                       >
//                         <Shield className="h-4 w-4" />
//                       </Button>
//                       <Button
//                         onClick={() => handleEditRol(rol)}
//                         variant="outline"
//                         size="sm"
//                         disabled={actionLoading === rol.id}
//                         title="Editar"
//                       >
//                         <Pencil className="h-4 w-4" />
//                       </Button>
//                       <Button
//                         onClick={() => handleDeleteRol(rol)}
//                         variant="outline"
//                         size="sm"
//                         disabled={actionLoading === rol.id}
//                         title="Eliminar"
//                       >
//                         <Trash2 className="h-4 w-4" />
//                       </Button>
//                     </div>
//                   </TableCell>
//                 </TableRow>
//               ))
//             )}
//           </TableBody>
//         </Table>
//       </div>

//       {/* Pagination */}
//       {totalPages > 1 && (
//         <div className="flex items-center justify-between">
//           <div className="text-sm text-muted-foreground">
//             Mostrando {(currentPage - 1) * pageSize + 1} a{" "}
//             {Math.min(currentPage * pageSize, totalRoles)} de {totalRoles}{" "}
//             resultados
//           </div>

//           <div className="flex items-center gap-2">
//             <Button
//               variant="outline"
//               size="sm"
//               onClick={() => handlePageChange(currentPage - 1)}
//               disabled={currentPage === 1 || loading}
//             >
//               <ChevronLeft className="h-4 w-4" />
//               Anterior
//             </Button>

//             <div className="flex items-center gap-1">
//               {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
//                 let page;
//                 if (totalPages <= 5) {
//                   page = i + 1;
//                 } else if (currentPage <= 3) {
//                   page = i + 1;
//                 } else if (currentPage >= totalPages - 2) {
//                   page = totalPages - 4 + i;
//                 } else {
//                   page = currentPage - 2 + i;
//                 }

//                 return (
//                   <Button
//                     key={page}
//                     variant={currentPage === page ? "default" : "outline"}
//                     size="sm"
//                     onClick={() => handlePageChange(page)}
//                     disabled={loading}
//                   >
//                     {page}
//                   </Button>
//                 );
//               })}
//             </div>

//             <Button
//               variant="outline"
//               size="sm"
//               onClick={() => handlePageChange(currentPage + 1)}
//               disabled={currentPage === totalPages || loading}
//             >
//               Siguiente
//               <ChevronRight className="h-4 w-4" />
//             </Button>
//           </div>
//         </div>
//       )}

//       {/* Form Dialog */}
//       <RolFormDialog
//         open={isFormOpen}
//         onClose={() => setIsFormOpen(false)}
//         onSubmit={handleFormSubmit}
//         rol={selectedRol}
//         isLoading={actionLoading !== null}
//       />

//       {/* Permisos Dialog */}
//       <PermisosRolDialog
//         open={isPermisosOpen}
//         onClose={() => setIsPermisosOpen(false)}
//         rol={rolForPermisos}
//         onSuccess={handlePermisosSuccess}
//       />

//       {/* Confirmation Dialog */}
//       <ConfirmationDialog
//         open={isConfirmOpen}
//         onClose={() => setIsConfirmOpen(false)}
//         onConfirm={confirmDelete}
//         title="¿Eliminar rol?"
//         message={`¿Estás seguro de que deseas eliminar el rol "${rolToDelete?.nombre}"? Esta acción no se puede deshacer.`}
//         confirmText="Eliminar"
//         isLoading={actionLoading !== null}
//       />
//     </div>
//   );
// }
