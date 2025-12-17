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
// import { bulkUpdateUsers, deleteUser, exportToCSV, exportToExcel, exportToPDF, getRegions, getRoles, getUsers, toggleUserActive } from "../actions/usuarios";
// import { getOficinas, Oficina, OficinasResponse } from "../actions/oficinas";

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
  // const [profiles, setProfiles] = useState<Profile[]>([]);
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
    // activo: true,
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
    // loadRoles();
    loadRegions();
    loadOficinas();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      console.log(filters)
      // const payload = {
      //   paginate: true,
      //   page: 1,
      //   limit: 10
      // }
      const response = await getFuncionariosSAG(filters);
    //   const response = {
    // "success": true,
    // "data": [
    //         {
    //             "uuid": "6f295428-3031-41a2-92d2-e485a064c48c",
    //             "personaId": 1030,
    //             "activo": true,
    //             "createdAt": "2024-11-15 08:48:11.671",
    //             "updatedAt": "2025-10-14 16:33:28.086",
    //             "deletedAt": null,
    //             "slug": "furipruebas",
    //             "rolesFuncionario": [
    //                 {
    //                     "uuid": "578610e8-c90b-435c-8f18-7c86275ccc75",
    //                     "activo": true,
    //                     "createdAt": "2024-11-15 08:48:12.069",
    //                     "updatedAt": "2024-11-15 08:48:12.069",
    //                     "deletedAt": null,
    //                     "rol": {
    //                         "uuid": "f93e662b-dec1-4d02-abb5-23a9a5b520db",
    //                         "codigo": "JOS",
    //                         "rol": "Jefe de Oficina Sectorial",
    //                         "descripcion": "Jefe de oficina sectorial (división pecuaria)",
    //                         "activo": true,
    //                         "createdAt": "2024-11-05 12:14:46.970",
    //                         "updatedAt": "2025-10-14 16:05:47.501",
    //                         "deletedAt": null,
    //                         "slug": "jefe-de-oficina-sectorial"
    //                     },
    //                     "oficina": {
    //                         "uuid": "e211f41d-f484-4441-90b6-85bf127b9606",
    //                         "nombre": "Metropolitana",
    //                         "descripcion": null,
    //                         "activo": true,
    //                         "createdAt": "2024-10-31 16:16:14.701",
    //                         "updatedAt": "2025-10-14 16:05:55.621",
    //                         "deletedAt": null,
    //                         "slug": "metropolitana"
    //                     }
    //                 },
    //                 {
    //                     "uuid": "b17345ca-b84c-4a11-9d38-4d298fb9c5b6",
    //                     "activo": true,
    //                     "createdAt": "2025-01-15 13:12:26.773",
    //                     "updatedAt": "2025-01-15 13:12:26.773",
    //                     "deletedAt": null,
    //                     "rol": {
    //                         "uuid": "6cca11fd-38aa-4573-b597-d5980f55d305",
    //                         "codigo": "MVO",
    //                         "rol": "Médico Veterinario Oficial",
    //                         "descripcion": "Médico veterinario oficial (división pecuaria)",
    //                         "activo": true,
    //                         "createdAt": "2024-11-05 12:38:07.935",
    //                         "updatedAt": "2025-10-14 16:05:47.638",
    //                         "deletedAt": null,
    //                         "slug": "medico-veterinario-oficial"
    //                     },
    //                     "oficina": {
    //                         "uuid": "da1302d0-e0ef-4a86-bb5a-414774577867",
    //                         "nombre": "Antofagasta",
    //                         "descripcion": null,
    //                         "activo": true,
    //                         "createdAt": "2024-10-31 16:16:12.052",
    //                         "updatedAt": "2025-10-14 16:05:52.919",
    //                         "deletedAt": null,
    //                         "slug": "antofagasta"
    //                     }
    //                 },
    //                 {
    //                     "uuid": "3906c78d-a92d-43ac-acbf-53411f460231",
    //                     "activo": true,
    //                     "createdAt": "2025-05-22 12:45:11.839",
    //                     "updatedAt": "2025-05-22 12:45:11.839",
    //                     "deletedAt": null,
    //                     "rol": {
    //                         "uuid": "398bc4c4-00ed-49f4-a867-432a114192f3",
    //                         "codigo": "APT",
    //                         "rol": "Administrador Plataforma de Tramites",
    //                         "descripcion": "Administrador Plataforma de Tramites",
    //                         "activo": true,
    //                         "createdAt": "2025-05-22 12:44:14.609",
    //                         "updatedAt": "2025-10-14 16:05:48.202",
    //                         "deletedAt": null,
    //                         "slug": "administrador-plataforma-de-tramites"
    //                     },
    //                     "oficina": {
    //                         "uuid": "2ef40db3-69e8-437e-8ba6-2ba76b836e12",
    //                         "nombre": "Dirección Nacional",
    //                         "descripcion": null,
    //                         "activo": true,
    //                         "createdAt": "2024-10-31 16:16:09.554",
    //                         "updatedAt": "2025-10-14 16:05:48.938",
    //                         "deletedAt": null,
    //                         "slug": "direccion-nacional"
    //                     }
    //                 },
    //                 {
    //                     "uuid": "c8cc4585-fe8a-467a-a891-7c634cede97d",
    //                     "activo": true,
    //                     "createdAt": "2025-06-10 06:06:05.301",
    //                     "updatedAt": "2025-06-10 06:06:05.301",
    //                     "deletedAt": null,
    //                     "rol": {
    //                         "uuid": "b6d80991-6884-4e72-8ade-556d7403b838",
    //                         "codigo": "STI",
    //                         "rol": "Soporte Tecnologias de la informacion",
    //                         "descripcion": "Soporte Tecnologias de la informacion",
    //                         "activo": true,
    //                         "createdAt": "2025-06-10 06:02:51.941",
    //                         "updatedAt": "2025-10-14 16:05:48.339",
    //                         "deletedAt": null,
    //                         "slug": "soporte-tecnologias-de-la-informacion"
    //                     },
    //                     "oficina": {
    //                         "uuid": "31878483-283f-4ae8-b7df-46af0b2e9410",
    //                         "nombre": "Oficina Nivel Central",
    //                         "descripcion": null,
    //                         "activo": true,
    //                         "createdAt": "2024-10-31 16:16:09.620",
    //                         "updatedAt": "2025-10-14 16:05:49.147",
    //                         "deletedAt": null,
    //                         "slug": "oficina-nivel-central"
    //                     }
    //                 },
    //                 {
    //                     "uuid": "acfa2b34-6dda-4de1-bf31-d10fa1e55b6c",
    //                     "activo": true,
    //                     "createdAt": "2025-10-10 05:52:43.687",
    //                     "updatedAt": "2025-10-10 05:52:43.687",
    //                     "deletedAt": null,
    //                     "rol": {
    //                         "uuid": "99aa8785-5801-4da4-9e8e-7622f0bfbb7b",
    //                         "codigo": "A-SIRSD",
    //                         "rol": "Administrador Plataforma",
    //                         "descripcion": "Administrador Plataforma SIRSD",
    //                         "activo": true,
    //                         "createdAt": "2025-10-10 05:49:08.178",
    //                         "updatedAt": "2025-11-28 11:26:15.968",
    //                         "deletedAt": null,
    //                         "slug": "administrador-plataforma"
    //                     },
    //                     "oficina": {
    //                         "uuid": "2ef40db3-69e8-437e-8ba6-2ba76b836e12",
    //                         "nombre": "Dirección Nacional",
    //                         "descripcion": null,
    //                         "activo": true,
    //                         "createdAt": "2024-10-31 16:16:09.554",
    //                         "updatedAt": "2025-10-14 16:05:48.938",
    //                         "deletedAt": null,
    //                         "slug": "direccion-nacional"
    //                     }
    //                 }
    //             ],
    //             "persona": {
    //                 "id": 1030,
    //                 "uuid": "cdad2ac3-6545-4329-a3cc-2ff29dd72cb3",
    //                 "nombres": "Pruebas",
    //                 "apellido1": "Furi",
    //                 "apellido2": null,
    //                 "nombreSocial": null,
    //                 "email": "furipruebas@sag.gob.cl",
    //                 "telefono": null,
    //                 "createdAt": "2024-11-15 08:47:18",
    //                 "updatedAt": "2024-11-15 08:47:18",
    //                 "activo": true,
    //                 "genero": {
    //                     "id": 7,
    //                     "genero": "Prefiero no responder",
    //                     "createdAt": "2024-08-01 13:34:52",
    //                     "updatedAt": "2024-08-01 13:34:52",
    //                     "activo": true
    //                 },
    //                 "direcciones": [],
    //                 "discapacidades": [],
    //                 "documentos": [
    //                     {
    //                         "id": 1206,
    //                         "personaId": 1030,
    //                         "documentoIdentidadTipoId": 1,
    //                         "numeroDocumento": "18193085-3",
    //                         "activo": true,
    //                         "createdAt": "2025-02-05 13:34:21",
    //                         "updatedAt": "2025-02-05 13:34:21",
    //                         "documentoIdentidadTipo": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         },
    //                         "tipoDocumento": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         }
    //                     }
    //                 ]
    //             }
    //         },
    //         {
    //             "uuid": "5900accb-b7b8-47b1-b017-d15598fe4ecc",
    //             "personaId": 1036,
    //             "activo": true,
    //             "createdAt": "2024-11-18 07:51:51.568",
    //             "updatedAt": "2025-10-14 16:33:27.284",
    //             "deletedAt": null,
    //             "slug": "juan-matamala",
    //             "rolesFuncionario": [
    //                 {
    //                     "uuid": "3a91928c-76d3-4b71-ad27-22ee5e40d975",
    //                     "activo": true,
    //                     "createdAt": "2024-11-18 07:51:52.033",
    //                     "updatedAt": "2024-11-18 07:51:52.033",
    //                     "deletedAt": null,
    //                     "rol": {
    //                         "uuid": "8bef9892-e048-4e7b-a644-550fa18cea21",
    //                         "codigo": "CoorDti",
    //                         "rol": "Coordinador de Proyectos",
    //                         "descripcion": "Coordinador de Proyectos (DTI)",
    //                         "activo": true,
    //                         "createdAt": "2024-11-18 07:49:06.396",
    //                         "updatedAt": "2025-10-14 16:05:47.775",
    //                         "deletedAt": null,
    //                         "slug": "coordinador-de-proyectos"
    //                     },
    //                     "oficina": {
    //                         "uuid": "31878483-283f-4ae8-b7df-46af0b2e9410",
    //                         "nombre": "Oficina Nivel Central",
    //                         "descripcion": null,
    //                         "activo": true,
    //                         "createdAt": "2024-10-31 16:16:09.620",
    //                         "updatedAt": "2025-10-14 16:05:49.147",
    //                         "deletedAt": null,
    //                         "slug": "oficina-nivel-central"
    //                     }
    //                 }
    //             ],
    //             "persona": {
    //                 "id": 1036,
    //                 "uuid": "a5c52db7-e8f9-428c-93dc-52687bcaaddb",
    //                 "nombres": "Juan",
    //                 "apellido1": "Matamala",
    //                 "apellido2": null,
    //                 "nombreSocial": null,
    //                 "email": "juan.matamala@sag.gob.cl",
    //                 "telefono": null,
    //                 "createdAt": "2024-11-18 07:45:05",
    //                 "updatedAt": "2024-11-18 07:45:05",
    //                 "activo": true,
    //                 "discapacidades": [],
    //                 "genero": {
    //                     "id": 2,
    //                     "genero": "Masculino",
    //                     "createdAt": "2024-08-01 13:34:51",
    //                     "updatedAt": "2024-08-01 13:34:51",
    //                     "activo": true
    //                 },
    //                 "documentos": [],
    //                 "direcciones": []
    //             }
    //         },
    //         {
    //             "uuid": "8fd09fc8-4d00-45f0-b0d1-31ce58a3cbed",
    //             "personaId": 1073,
    //             "activo": true,
    //             "createdAt": "2024-12-23 07:03:33.073",
    //             "updatedAt": "2025-10-14 16:33:00.387",
    //             "deletedAt": null,
    //             "slug": "paula-acosta",
    //             "rolesFuncionario": [
    //                 {
    //                     "uuid": "7da5fefd-aa3e-44f6-9815-806dddf3e0c2",
    //                     "activo": true,
    //                     "createdAt": "2024-12-23 07:03:33.937",
    //                     "updatedAt": "2024-12-23 07:03:33.937",
    //                     "deletedAt": null,
    //                     "rol": {
    //                         "uuid": "6cca11fd-38aa-4573-b597-d5980f55d305",
    //                         "codigo": "MVO",
    //                         "rol": "Médico Veterinario Oficial",
    //                         "descripcion": "Médico veterinario oficial (división pecuaria)",
    //                         "activo": true,
    //                         "createdAt": "2024-11-05 12:38:07.935",
    //                         "updatedAt": "2025-10-14 16:05:47.638",
    //                         "deletedAt": null,
    //                         "slug": "medico-veterinario-oficial"
    //                     },
    //                     "oficina": {
    //                         "uuid": "9e66d8d3-40c7-49f0-9a69-a03ee530be6c",
    //                         "nombre": "San Antonio",
    //                         "descripcion": null,
    //                         "activo": true,
    //                         "createdAt": "2024-10-31 16:16:10.851",
    //                         "updatedAt": "2025-10-14 16:05:51.701",
    //                         "deletedAt": null,
    //                         "slug": "san-antonio"
    //                     }
    //                 }
    //             ],
    //             "persona": {
    //                 "id": 1073,
    //                 "uuid": "a9401fcc-e7b7-4627-8201-cc6aea0a2395",
    //                 "nombres": "Paula Antonia",
    //                 "apellido1": "Acosta",
    //                 "apellido2": "Alvarez",
    //                 "nombreSocial": null,
    //                 "email": "paula.acosta@sag.gob.cl",
    //                 "telefono": null,
    //                 "createdAt": "2024-12-18 15:40:12",
    //                 "updatedAt": "2024-12-18 15:40:12",
    //                 "activo": true,
    //                 "genero": {
    //                     "id": 7,
    //                     "genero": "Prefiero no responder",
    //                     "createdAt": "2024-08-01 13:34:52",
    //                     "updatedAt": "2024-08-01 13:34:52",
    //                     "activo": true
    //                 },
    //                 "discapacidades": [],
    //                 "direcciones": [],
    //                 "documentos": [
    //                     {
    //                         "id": 1143,
    //                         "personaId": 1073,
    //                         "documentoIdentidadTipoId": 1,
    //                         "numeroDocumento": "10758624-5",
    //                         "activo": true,
    //                         "createdAt": "2024-12-23 06:42:20",
    //                         "updatedAt": "2024-12-23 06:42:20",
    //                         "documentoIdentidadTipo": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         },
    //                         "tipoDocumento": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         }
    //                     }
    //                 ]
    //             }
    //         },
    //         {
    //             "uuid": "01c3ead9-a5b2-459a-959c-caa451ef2c02",
    //             "personaId": 1074,
    //             "activo": true,
    //             "createdAt": "2024-12-23 07:03:55.790",
    //             "updatedAt": "2025-10-14 16:32:59.685",
    //             "deletedAt": null,
    //             "slug": "yanet-acuna",
    //             "rolesFuncionario": [
    //                 {
    //                     "uuid": "1e2787a1-a53c-4b23-8b7b-51f84d6f522b",
    //                     "activo": true,
    //                     "createdAt": "2024-12-23 07:03:56.212",
    //                     "updatedAt": "2024-12-23 07:03:56.212",
    //                     "deletedAt": null,
    //                     "rol": {
    //                         "uuid": "6cca11fd-38aa-4573-b597-d5980f55d305",
    //                         "codigo": "MVO",
    //                         "rol": "Médico Veterinario Oficial",
    //                         "descripcion": "Médico veterinario oficial (división pecuaria)",
    //                         "activo": true,
    //                         "createdAt": "2024-11-05 12:38:07.935",
    //                         "updatedAt": "2025-10-14 16:05:47.638",
    //                         "deletedAt": null,
    //                         "slug": "medico-veterinario-oficial"
    //                     },
    //                     "oficina": {
    //                         "uuid": "9e66d8d3-40c7-49f0-9a69-a03ee530be6c",
    //                         "nombre": "San Antonio",
    //                         "descripcion": null,
    //                         "activo": true,
    //                         "createdAt": "2024-10-31 16:16:10.851",
    //                         "updatedAt": "2025-10-14 16:05:51.701",
    //                         "deletedAt": null,
    //                         "slug": "san-antonio"
    //                     }
    //                 }
    //             ],
    //             "persona": {
    //                 "id": 1074,
    //                 "uuid": "9b8b307d-a031-461f-8ae7-19be050ccb9b",
    //                 "nombres": "Yanet Elvira",
    //                 "apellido1": "Acuña",
    //                 "apellido2": "Alvarez",
    //                 "nombreSocial": null,
    //                 "email": "yanet.acuna@sag.gob.cl",
    //                 "telefono": null,
    //                 "createdAt": "2024-12-18 15:40:14",
    //                 "updatedAt": "2024-12-18 15:40:14",
    //                 "activo": true,
    //                 "genero": {
    //                     "id": 7,
    //                     "genero": "Prefiero no responder",
    //                     "createdAt": "2024-08-01 13:34:52",
    //                     "updatedAt": "2024-08-01 13:34:52",
    //                     "activo": true
    //                 },
    //                 "discapacidades": [],
    //                 "direcciones": [],
    //                 "documentos": [
    //                     {
    //                         "id": 1144,
    //                         "personaId": 1074,
    //                         "documentoIdentidadTipoId": 1,
    //                         "numeroDocumento": "16272950-0",
    //                         "activo": true,
    //                         "createdAt": "2024-12-23 06:42:27",
    //                         "updatedAt": "2024-12-23 06:42:27",
    //                         "documentoIdentidadTipo": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         },
    //                         "tipoDocumento": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         }
    //                     }
    //                 ]
    //             }
    //         },
    //         {
    //             "uuid": "b1334bd8-b5e6-4245-aecf-f3709bda781e",
    //             "personaId": 1075,
    //             "activo": true,
    //             "createdAt": "2024-12-23 07:04:22.973",
    //             "updatedAt": "2025-10-14 16:32:59.087",
    //             "deletedAt": null,
    //             "slug": "alejandra-alvarez",
    //             "rolesFuncionario": [
    //                 {
    //                     "uuid": "9dac4d0b-6936-484d-b93f-0a4f986abcd0",
    //                     "activo": true,
    //                     "createdAt": "2024-12-23 07:04:23.390",
    //                     "updatedAt": "2024-12-23 07:04:23.390",
    //                     "deletedAt": null,
    //                     "rol": {
    //                         "uuid": "6cca11fd-38aa-4573-b597-d5980f55d305",
    //                         "codigo": "MVO",
    //                         "rol": "Médico Veterinario Oficial",
    //                         "descripcion": "Médico veterinario oficial (división pecuaria)",
    //                         "activo": true,
    //                         "createdAt": "2024-11-05 12:38:07.935",
    //                         "updatedAt": "2025-10-14 16:05:47.638",
    //                         "deletedAt": null,
    //                         "slug": "medico-veterinario-oficial"
    //                     },
    //                     "oficina": {
    //                         "uuid": "51a5b206-51eb-4a83-8bc7-977f5ebe682d",
    //                         "nombre": "Quillota",
    //                         "descripcion": null,
    //                         "activo": true,
    //                         "createdAt": "2024-10-31 16:16:13.606",
    //                         "updatedAt": "2025-10-14 16:05:54.495",
    //                         "deletedAt": null,
    //                         "slug": "quillota"
    //                     }
    //                 }
    //             ],
    //             "persona": {
    //                 "id": 1075,
    //                 "uuid": "773b8868-64f8-4c85-92f2-01f650c6a1cd",
    //                 "nombres": "Maria Alejandra",
    //                 "apellido1": "Alvarez",
    //                 "apellido2": "Huitrayao",
    //                 "nombreSocial": null,
    //                 "email": "alejandra.alvarez@sag.gob.cl",
    //                 "telefono": null,
    //                 "createdAt": "2024-12-18 15:40:16",
    //                 "updatedAt": "2024-12-18 15:40:16",
    //                 "activo": true,
    //                 "genero": {
    //                     "id": 7,
    //                     "genero": "Prefiero no responder",
    //                     "createdAt": "2024-08-01 13:34:52",
    //                     "updatedAt": "2024-08-01 13:34:52",
    //                     "activo": true
    //                 },
    //                 "discapacidades": [],
    //                 "direcciones": [],
    //                 "documentos": [
    //                     {
    //                         "id": 1145,
    //                         "personaId": 1075,
    //                         "documentoIdentidadTipoId": 1,
    //                         "numeroDocumento": "9667411-2",
    //                         "activo": true,
    //                         "createdAt": "2024-12-23 06:42:35",
    //                         "updatedAt": "2024-12-23 06:42:35",
    //                         "documentoIdentidadTipo": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         },
    //                         "tipoDocumento": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         }
    //                     }
    //                 ]
    //             }
    //         },
    //         {
    //             "uuid": "05a0e05d-262f-462b-b95e-3f91c28e8fa9",
    //             "personaId": 1076,
    //             "activo": true,
    //             "createdAt": "2024-12-23 07:04:43.537",
    //             "updatedAt": "2025-10-14 16:32:58.185",
    //             "deletedAt": null,
    //             "slug": "javier-araya",
    //             "rolesFuncionario": [
    //                 {
    //                     "uuid": "b53b313e-fbe9-40de-b43e-5771a29f87a3",
    //                     "activo": true,
    //                     "createdAt": "2024-12-23 07:04:44.506",
    //                     "updatedAt": "2024-12-23 07:04:44.506",
    //                     "deletedAt": null,
    //                     "rol": {
    //                         "uuid": "6cca11fd-38aa-4573-b597-d5980f55d305",
    //                         "codigo": "MVO",
    //                         "rol": "Médico Veterinario Oficial",
    //                         "descripcion": "Médico veterinario oficial (división pecuaria)",
    //                         "activo": true,
    //                         "createdAt": "2024-11-05 12:38:07.935",
    //                         "updatedAt": "2025-10-14 16:05:47.638",
    //                         "deletedAt": null,
    //                         "slug": "medico-veterinario-oficial"
    //                     },
    //                     "oficina": {
    //                         "uuid": "51a5b206-51eb-4a83-8bc7-977f5ebe682d",
    //                         "nombre": "Quillota",
    //                         "descripcion": null,
    //                         "activo": true,
    //                         "createdAt": "2024-10-31 16:16:13.606",
    //                         "updatedAt": "2025-10-14 16:05:54.495",
    //                         "deletedAt": null,
    //                         "slug": "quillota"
    //                     }
    //                 }
    //             ],
    //             "persona": {
    //                 "id": 1076,
    //                 "uuid": "cdf3b24a-121e-4786-be35-6b6e8b73d0f0",
    //                 "nombres": "Javier Antonio",
    //                 "apellido1": "Araya",
    //                 "apellido2": "Benavente",
    //                 "nombreSocial": null,
    //                 "email": "javier.araya@sag.gob.cl",
    //                 "telefono": null,
    //                 "createdAt": "2024-12-18 15:40:18",
    //                 "updatedAt": "2024-12-18 15:40:18",
    //                 "activo": true,
    //                 "discapacidades": [],
    //                 "genero": {
    //                     "id": 7,
    //                     "genero": "Prefiero no responder",
    //                     "createdAt": "2024-08-01 13:34:52",
    //                     "updatedAt": "2024-08-01 13:34:52",
    //                     "activo": true
    //                 },
    //                 "direcciones": [],
    //                 "documentos": [
    //                     {
    //                         "id": 1146,
    //                         "personaId": 1076,
    //                         "documentoIdentidadTipoId": 1,
    //                         "numeroDocumento": "10302099-9",
    //                         "activo": true,
    //                         "createdAt": "2024-12-23 06:42:46",
    //                         "updatedAt": "2024-12-23 06:42:46",
    //                         "documentoIdentidadTipo": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         },
    //                         "tipoDocumento": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         }
    //                     }
    //                 ]
    //             }
    //         },
    //         {
    //             "uuid": "0f30a240-a586-4f93-a98d-566e50784d82",
    //             "personaId": 1077,
    //             "activo": true,
    //             "createdAt": "2024-12-23 07:05:06.302",
    //             "updatedAt": "2025-10-14 16:32:57.585",
    //             "deletedAt": null,
    //             "slug": "javiera-arellano",
    //             "rolesFuncionario": [
    //                 {
    //                     "uuid": "38c7f30c-3b16-4949-954d-3cb936ec1b0f",
    //                     "activo": true,
    //                     "createdAt": "2024-12-23 07:05:06.713",
    //                     "updatedAt": "2024-12-23 07:05:06.713",
    //                     "deletedAt": null,
    //                     "rol": {
    //                         "uuid": "6cca11fd-38aa-4573-b597-d5980f55d305",
    //                         "codigo": "MVO",
    //                         "rol": "Médico Veterinario Oficial",
    //                         "descripcion": "Médico veterinario oficial (división pecuaria)",
    //                         "activo": true,
    //                         "createdAt": "2024-11-05 12:38:07.935",
    //                         "updatedAt": "2025-10-14 16:05:47.638",
    //                         "deletedAt": null,
    //                         "slug": "medico-veterinario-oficial"
    //                     },
    //                     "oficina": {
    //                         "uuid": "9e66d8d3-40c7-49f0-9a69-a03ee530be6c",
    //                         "nombre": "San Antonio",
    //                         "descripcion": null,
    //                         "activo": true,
    //                         "createdAt": "2024-10-31 16:16:10.851",
    //                         "updatedAt": "2025-10-14 16:05:51.701",
    //                         "deletedAt": null,
    //                         "slug": "san-antonio"
    //                     }
    //                 },
    //                 {
    //                     "uuid": "6bcb0a88-4f46-4774-a603-53af73d79129",
    //                     "activo": true,
    //                     "createdAt": "2024-12-23 07:15:46.179",
    //                     "updatedAt": "2024-12-23 07:15:46.179",
    //                     "deletedAt": null,
    //                     "rol": {
    //                         "uuid": "f93e662b-dec1-4d02-abb5-23a9a5b520db",
    //                         "codigo": "JOS",
    //                         "rol": "Jefe de Oficina Sectorial",
    //                         "descripcion": "Jefe de oficina sectorial (división pecuaria)",
    //                         "activo": true,
    //                         "createdAt": "2024-11-05 12:14:46.970",
    //                         "updatedAt": "2025-10-14 16:05:47.501",
    //                         "deletedAt": null,
    //                         "slug": "jefe-de-oficina-sectorial"
    //                     },
    //                     "oficina": {
    //                         "uuid": "9e66d8d3-40c7-49f0-9a69-a03ee530be6c",
    //                         "nombre": "San Antonio",
    //                         "descripcion": null,
    //                         "activo": true,
    //                         "createdAt": "2024-10-31 16:16:10.851",
    //                         "updatedAt": "2025-10-14 16:05:51.701",
    //                         "deletedAt": null,
    //                         "slug": "san-antonio"
    //                     }
    //                 }
    //             ],
    //             "persona": {
    //                 "id": 1077,
    //                 "uuid": "c5ca9897-f171-4a46-b0e6-dec6ba6dc4e4",
    //                 "nombres": "Javiera",
    //                 "apellido1": "Arellano",
    //                 "apellido2": "Olguín",
    //                 "nombreSocial": null,
    //                 "email": "javiera.arellano@sag.gob.cl",
    //                 "telefono": null,
    //                 "createdAt": "2024-12-18 15:40:20",
    //                 "updatedAt": "2024-12-26 11:38:54",
    //                 "activo": true,
    //                 "genero": {
    //                     "id": 7,
    //                     "genero": "Prefiero no responder",
    //                     "createdAt": "2024-08-01 13:34:52",
    //                     "updatedAt": "2024-08-01 13:34:52",
    //                     "activo": true
    //                 },
    //                 "direcciones": [],
    //                 "discapacidades": [],
    //                 "documentos": [
    //                     {
    //                         "id": 1147,
    //                         "personaId": 1077,
    //                         "documentoIdentidadTipoId": 1,
    //                         "numeroDocumento": "17857137-0",
    //                         "activo": true,
    //                         "createdAt": "2024-12-23 06:42:52",
    //                         "updatedAt": "2024-12-26 11:38:54",
    //                         "documentoIdentidadTipo": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         },
    //                         "tipoDocumento": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         }
    //                     }
    //                 ]
    //             }
    //         },
    //         {
    //             "uuid": "a418c25a-a052-4411-af46-9c7b9c55f7f7",
    //             "personaId": 1078,
    //             "activo": true,
    //             "createdAt": "2024-12-23 07:05:28.084",
    //             "updatedAt": "2025-10-14 16:32:53.988",
    //             "deletedAt": null,
    //             "slug": "yenni-astete",
    //             "rolesFuncionario": [
    //                 {
    //                     "uuid": "f137f2d0-9f71-4012-885d-5ed8dc05291c",
    //                     "activo": true,
    //                     "createdAt": "2024-12-23 07:05:28.495",
    //                     "updatedAt": "2024-12-23 07:05:28.495",
    //                     "deletedAt": null,
    //                     "rol": {
    //                         "uuid": "6cca11fd-38aa-4573-b597-d5980f55d305",
    //                         "codigo": "MVO",
    //                         "rol": "Médico Veterinario Oficial",
    //                         "descripcion": "Médico veterinario oficial (división pecuaria)",
    //                         "activo": true,
    //                         "createdAt": "2024-11-05 12:38:07.935",
    //                         "updatedAt": "2025-10-14 16:05:47.638",
    //                         "deletedAt": null,
    //                         "slug": "medico-veterinario-oficial"
    //                     },
    //                     "oficina": {
    //                         "uuid": "4002893c-cdcc-493a-af5a-b37c3308bda6",
    //                         "nombre": "Oficina Regional de Valparaíso",
    //                         "descripcion": null,
    //                         "activo": true,
    //                         "createdAt": "2024-10-31 16:16:10.167",
    //                         "updatedAt": "2025-10-14 16:05:49.966",
    //                         "deletedAt": null,
    //                         "slug": "oficina-regional-de-valparaiso"
    //                     }
    //                 }
    //             ],
    //             "persona": {
    //                 "id": 1078,
    //                 "uuid": "d3990d5e-7203-4608-ad7c-cdeedbeec028",
    //                 "nombres": "Yenni Valentina",
    //                 "apellido1": "Astete",
    //                 "apellido2": "Salazar",
    //                 "nombreSocial": null,
    //                 "email": "yenni.astete@sag.gob.cl",
    //                 "telefono": null,
    //                 "createdAt": "2024-12-18 15:40:22",
    //                 "updatedAt": "2024-12-18 15:40:22",
    //                 "activo": true,
    //                 "genero": {
    //                     "id": 7,
    //                     "genero": "Prefiero no responder",
    //                     "createdAt": "2024-08-01 13:34:52",
    //                     "updatedAt": "2024-08-01 13:34:52",
    //                     "activo": true
    //                 },
    //                 "discapacidades": [],
    //                 "direcciones": [],
    //                 "documentos": [
    //                     {
    //                         "id": 1148,
    //                         "personaId": 1078,
    //                         "documentoIdentidadTipoId": 1,
    //                         "numeroDocumento": "14151524-1",
    //                         "activo": true,
    //                         "createdAt": "2024-12-23 06:43:00",
    //                         "updatedAt": "2024-12-23 06:43:00",
    //                         "documentoIdentidadTipo": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         },
    //                         "tipoDocumento": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         }
    //                     }
    //                 ]
    //             }
    //         },
    //         {
    //             "uuid": "036d8465-3841-48c2-a7b6-60fa7705f7e2",
    //             "personaId": 1079,
    //             "activo": true,
    //             "createdAt": "2024-12-23 07:05:46.283",
    //             "updatedAt": "2025-10-14 16:32:53.283",
    //             "deletedAt": null,
    //             "slug": "cynthia-bravo",
    //             "rolesFuncionario": [
    //                 {
    //                     "uuid": "cd272d26-c911-4770-b8b3-b73a6d425c2e",
    //                     "activo": true,
    //                     "createdAt": "2024-12-23 07:05:46.695",
    //                     "updatedAt": "2024-12-23 07:05:46.695",
    //                     "deletedAt": null,
    //                     "rol": {
    //                         "uuid": "6cca11fd-38aa-4573-b597-d5980f55d305",
    //                         "codigo": "MVO",
    //                         "rol": "Médico Veterinario Oficial",
    //                         "descripcion": "Médico veterinario oficial (división pecuaria)",
    //                         "activo": true,
    //                         "createdAt": "2024-11-05 12:38:07.935",
    //                         "updatedAt": "2025-10-14 16:05:47.638",
    //                         "deletedAt": null,
    //                         "slug": "medico-veterinario-oficial"
    //                     },
    //                     "oficina": {
    //                         "uuid": "9e66d8d3-40c7-49f0-9a69-a03ee530be6c",
    //                         "nombre": "San Antonio",
    //                         "descripcion": null,
    //                         "activo": true,
    //                         "createdAt": "2024-10-31 16:16:10.851",
    //                         "updatedAt": "2025-10-14 16:05:51.701",
    //                         "deletedAt": null,
    //                         "slug": "san-antonio"
    //                     }
    //                 }
    //             ],
    //             "persona": {
    //                 "id": 1079,
    //                 "uuid": "2d28275d-7f29-465e-8974-6d8eed9489ce",
    //                 "nombres": "Cynthia Nicole Andrea",
    //                 "apellido1": "Bravo",
    //                 "apellido2": "Ceron",
    //                 "nombreSocial": null,
    //                 "email": "cynthia.bravo@sag.gob.cl",
    //                 "telefono": null,
    //                 "createdAt": "2024-12-18 15:40:24",
    //                 "updatedAt": "2024-12-18 15:40:24",
    //                 "activo": true,
    //                 "genero": {
    //                     "id": 7,
    //                     "genero": "Prefiero no responder",
    //                     "createdAt": "2024-08-01 13:34:52",
    //                     "updatedAt": "2024-08-01 13:34:52",
    //                     "activo": true
    //                 },
    //                 "direcciones": [],
    //                 "discapacidades": [],
    //                 "documentos": [
    //                     {
    //                         "id": 1149,
    //                         "personaId": 1079,
    //                         "documentoIdentidadTipoId": 1,
    //                         "numeroDocumento": "16502520-2",
    //                         "activo": true,
    //                         "createdAt": "2024-12-23 06:43:08",
    //                         "updatedAt": "2024-12-23 06:43:08",
    //                         "documentoIdentidadTipo": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         },
    //                         "tipoDocumento": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         }
    //                     }
    //                 ]
    //             }
    //         },
    //         {
    //             "uuid": "2fa2b215-31a7-4ce9-83ba-ce90d079a3ec",
    //             "personaId": 1080,
    //             "activo": true,
    //             "createdAt": "2024-12-23 07:06:04.479",
    //             "updatedAt": "2025-10-14 16:32:51.689",
    //             "deletedAt": null,
    //             "slug": "nicolas-bravo",
    //             "rolesFuncionario": [
    //                 {
    //                     "uuid": "bac71145-5c1c-4f27-9d51-2413ef4f0f19",
    //                     "activo": true,
    //                     "createdAt": "2024-12-23 07:06:04.896",
    //                     "updatedAt": "2024-12-23 07:06:04.896",
    //                     "deletedAt": null,
    //                     "rol": {
    //                         "uuid": "6cca11fd-38aa-4573-b597-d5980f55d305",
    //                         "codigo": "MVO",
    //                         "rol": "Médico Veterinario Oficial",
    //                         "descripcion": "Médico veterinario oficial (división pecuaria)",
    //                         "activo": true,
    //                         "createdAt": "2024-11-05 12:38:07.935",
    //                         "updatedAt": "2025-10-14 16:05:47.638",
    //                         "deletedAt": null,
    //                         "slug": "medico-veterinario-oficial"
    //                     },
    //                     "oficina": {
    //                         "uuid": "a680d34f-f289-4846-9fa1-ec7cb5ee1a81",
    //                         "nombre": "Valparaíso",
    //                         "descripcion": null,
    //                         "activo": true,
    //                         "createdAt": "2024-10-31 16:16:14.083",
    //                         "updatedAt": "2025-10-14 16:05:55.073",
    //                         "deletedAt": null,
    //                         "slug": "valparaiso"
    //                     }
    //                 }
    //             ],
    //             "persona": {
    //                 "id": 1080,
    //                 "uuid": "a9227373-45ee-4d1a-975e-ed2c8fdab204",
    //                 "nombres": "Nicolás Eduardo",
    //                 "apellido1": "Bravo",
    //                 "apellido2": "Medel",
    //                 "nombreSocial": null,
    //                 "email": "nicolas.bravo@sag.gob.cl",
    //                 "telefono": null,
    //                 "createdAt": "2024-12-18 15:40:27",
    //                 "updatedAt": "2024-12-18 15:40:27",
    //                 "activo": true,
    //                 "discapacidades": [],
    //                 "genero": {
    //                     "id": 7,
    //                     "genero": "Prefiero no responder",
    //                     "createdAt": "2024-08-01 13:34:52",
    //                     "updatedAt": "2024-08-01 13:34:52",
    //                     "activo": true
    //                 },
    //                 "direcciones": [],
    //                 "documentos": [
    //                     {
    //                         "id": 1150,
    //                         "personaId": 1080,
    //                         "documentoIdentidadTipoId": 1,
    //                         "numeroDocumento": "15069298-9",
    //                         "activo": true,
    //                         "createdAt": "2024-12-23 06:43:17",
    //                         "updatedAt": "2024-12-23 06:43:17",
    //                         "documentoIdentidadTipo": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         },
    //                         "tipoDocumento": {
    //                             "id": 1,
    //                             "tipoDocumento": "Cedula de identidad (run)",
    //                             "createdAt": "2024-08-01 13:34:50",
    //                             "updatedAt": "2024-08-01 13:34:50",
    //                             "activo": true
    //                         }
    //                     }
    //                 ]
    //             }
    //         }
    //     ]
    // }

      console.log("response", response)
      // console.log("Users loaded successfully:", response); // Log added for debugging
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

  // const loadRoles = async () => {
  //   try {
  //     console.log("Loading roles..."); // Log added for debugging
  //     const response = await getRoles();
  //     console.log("Roles loaded successfully:", response.data); // Log added for debugging
  //     setRoles(response.data);
  //   } catch (error) {
  //     console.error("Error loading roles:", error); // Log added for debugging
  //   }
  // }

  // const loadOficinas = async () => {
  //     try {
  //       const response = await getOficinas();
  //       if (response.success) {
  //         setOficinas(response.data);
  //       }
  //     } catch (error) {
  //       console.error("Error loading oficinas:", error);
  //     }
  // };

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

  const loadOficinas = async () => {
    try {
      const response = await getOficinas({ codigoRegion });
      console.log("Oficinas loaded successfully:xx", response);
      if (response.success) {
        setOficinas(response.data);
      }
    } catch (error) {
      console.error("Error loading oficinas:", error);
    }
};

useEffect(() => {
  loadOficinas();
  console.log("Oficinas loaded successfully:", oficinas);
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
    console.log(`🔄 Filter change: ${key} = ${value}`);

    // Validar el valor de limit
    let processedValue = value;
    if (key === "limit") {
      const numValue = Number(value);
      processedValue = !isNaN(numValue) && numValue > 0 ? numValue : 10;
      console.log(`🔄 Processed limit value: ${processedValue}`);
    }

    console.log(processedValue)
    console.log(key)
    if (key === "codigoRegion") {
      setCodigoRegion(processedValue)
      // setSearchOficinaUUID("")
      setFilters((prev: any) => ({
        ...prev,
        oficinaUUID: "",
      }))
    }

    // const newFilters = {
    //   ...filters,
    //   [key]: processedValue,
    //   page: 1,
    // };
    setFilters((prev) => ({
      ...prev,
      [key]: processedValue,
      page: 1,
    }))
    console.log("🔄 New filters state:", filters);
    // setFilters(newFilters);
    // Clear selected users when filters change
    setSelectedUsers([]);
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
    // console.log("FILTROS", filters)
    // loadUsers()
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

  // const handleCreateUser = () => {
  //   setEditingUser(undefined);
  //   setShowUserForm(true);
  // };

  const handleCreateUser = (user: any) => {
    // setEditingUser(undefined);
    // setShowUserForm(true);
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
    console.log("User submitted:", user); // Log added for debugging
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
    // console.log("User submitted:", user); // Log added for debugging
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

  // const handleDeleteUser = (user: User) => {
  //   setConfirmDialog({
  //     isOpen: true,
  //     title: "Confirmar eliminación de usuario",
  //     userName: `${user.nombre} ${user.primerApellido}`,
  //     onConfirm: async () => {
  //       try {
  //         await deleteUser(user.id);
  //         console.log(`User ${user.id} deleted.`); // Log added for debugging
  //         loadUsers();
  //       } catch (error) {
  //         console.error("Error deleting user:", error); // Log added for debugging
  //       }
  //     },
  //     variant: "destructive",
  //   });
  // };

  // const handleBulkAction = (action: string) => {
  //   if (selectedUsers.length === 0) {
  //     alert("Debe seleccionar al menos un usuario");
  //     return;
  //   }

  //   switch (action) {
  //     case "activate":
  //       setConfirmDialog({
  //         isOpen: true,
  //         title: "Activar Usuarios",
  //         message: `¿Está seguro que desea activar ${selectedUsers.length} usuario(s)?`,
  //         onConfirm: () =>
  //           executeBulkAction({ userIds: selectedUsers, action: "activate" }),
  //       });
  //       break;
  //     case "deactivate":
  //       setConfirmDialog({
  //         isOpen: true,
  //         title: "Desactivar Usuarios",
  //         message: `¿Está seguro que desea desactivar ${selectedUsers.length} usuario(s)?`,
  //         onConfirm: () =>
  //           executeBulkAction({ userIds: selectedUsers, action: "deactivate" }),
  //         variant: "destructive",
  //       });
  //       break;
  //     case "updateRegion":
  //       setBulkActionData({ action: "updateRegion" });
  //       break;
  //     // case "updateResolution":
  //     //   setBulkActionData({ action: "updateResolution" });
  //     //   break;
  //   }
  // };

  // const executeBulkAction = async (request: BulkUpdateRequest) => {
  //   try {
  //     console.log("Executing bulk action:", request); // Log added for debugging
  //     await bulkUpdateUsers(request);
  //     console.log("Bulk action executed successfully."); // Log added for debugging
  //     loadUsers();
  //     setSelectedUsers([]);
  //     setBulkActionData({ action: "" });
  //   } catch (error) {
  //     console.error("Error executing bulk action:", error); // Log added for debugging
  //   }
  // };

  // const columns: Column<UserSAG>[] = [
  const columns: Column<any>[] = [
    // {
    //   key: "select",
    //   header: "",
    //   alwaysShow: true,
    //   cell: (user) => (
    //     <Checkbox
    //       checked={selectedUsers.includes(user.id)}
    //       onChange={() => handleUserSelect(user.id)}
    //     />
    //   ),
    // },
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
          
          
          {/* <Button
            variant="outline"
            size="sm"
            // onClick={() => handleToggleActive(user)}
            className="h-8 w-8 p-0"
            title={user.active ? "Desactivar usuario" : "Activar usuario"}
          >
            {user.active ? (
              <PowerOff className="h-4 w-4" />
            ) : (
              <Power className="h-4 w-4" />
            )}
          </Button> */}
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
        {/* <Button onClick={handleCreateUser}>
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Usuario
        </Button> */}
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
            {/* <Select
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
            /> */}

            {/* <Select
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
            /> */}

            {/* <Select
              value={
                filters.activo === undefined ? "all" : filters.activo.toString()
              }
              onChange={(e) => {
                handleFilterChange(
                  "activo",
                  e.target.value === "all" ? undefined : e.target.value === "true",
                );
              }}
              options={[
                { value: "true", label: "Activos" },
                { value: "false", label: "Inactivos" },
                { value: "all", label: "Todos" },
              ]}
            /> */}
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
            {/* <Checkbox
              checked={
                selectedUsers.length === users.length && users.length > 0
              }
              onChange={handleSelectAll}
            /> */}
            {/* <span className="text-sm font-medium">
              Seleccionar todos ({users.length})
            </span> */}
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

                  // const region = regions.find((region) => region.codigoRegion === codigoRegion);
                  
                  // if (region) {
                  //   setBulkActionData({
                  //     action: "updateRegion",
                  //     data: {
                  //       codigoRegion,
                  //       nombreRegion: region.nombreRegion,
                  //     },
                  //   });
                  // }
                }}
                
              >
                <option value="">Seleccionar nueva región</option>
                {/* {
                  regions.map((region) => (
                  <option key={region.codigoRegion} value={region.codigoRegion}>
                    {region.nombreRegion} ({region.abreviaturaRegion})
                  </option>
                ))
                } */}
              </Select>
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setBulkActionData({ action: "" })}
                >
                  Cancelar
                </Button>
                <Button
                  // onClick={() => {
                  //   if (bulkActionData.data?.codigoRegion) {
                  //     executeBulkAction({
                  //       userIds: selectedUsers,
                  //       action: "updateRegion",
                  //       data: bulkActionData.data,
                  //     });
                  //   }
                  // }}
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

