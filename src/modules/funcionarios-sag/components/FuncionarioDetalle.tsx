"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/global/components/ui/Button";
import { Badge } from "@/global/components/ui/Badge";
import { Card } from "@/global/components/ui/Card";
import { User } from "../types";
// import userService from "../services/userService";
import {
  ArrowLeft,
  Mail,
  CreditCard,
  MapPin,
  FileText,
  Briefcase,
  GraduationCap,
  Building,
} from "lucide-react";
import { getFuncionariosSAG } from "../actions/usuarios";
import { getFuncionarioByEmailUnformatted } from "@/modules/usuarios-SAG/actions/usuarios";
// import { getFuncionarioByEmailUnformatted, getFuncionarioById, getFuncionariosSAG } from "../actions/usuarios";

interface UserDetailProps {
  email: string;
}

export default function FuncionarioDetalle({ email }: UserDetailProps) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const emailParametro = searchParams.get("email");
  // useEffect(() => {
  //   loadUser();
  // }, [userId]);

  useEffect(() => {
    loadUsuario();
  }, [emailParametro]);

  const loadUsuario = async () => {
    try {
      setLoading(true);
      // const usuarioEncontrado = await getFuncionariosSAG({email: emailParametro ?? ""})

      const usuarioEncontrado = await getFuncionarioByEmailUnformatted(emailParametro ?? "")
      // const usuarioEncontrado =  [
      //       {
      //           "uuid": "6f295428-3031-41a2-92d2-e485a064c48c",
      //           "personaId": 1030,
      //           "activo": true,
      //           "createdAt": "2024-11-15 08:48:11.671",
      //           "updatedAt": "2025-10-14 16:33:28.086",
      //           "deletedAt": null,
      //           "slug": "furipruebas",
      //           "rolesFuncionario": [
      //               {
      //                   "uuid": "578610e8-c90b-435c-8f18-7c86275ccc75",
      //                   "activo": true,
      //                   "createdAt": "2024-11-15 08:48:12.069",
      //                   "updatedAt": "2024-11-15 08:48:12.069",
      //                   "deletedAt": null,
      //                   "rol": {
      //                       "uuid": "f93e662b-dec1-4d02-abb5-23a9a5b520db",
      //                       "codigo": "JOS",
      //                       "rol": "Jefe de Oficina Sectorial",
      //                       "descripcion": "Jefe de oficina sectorial (división pecuaria)",
      //                       "activo": true,
      //                       "createdAt": "2024-11-05 12:14:46.970",
      //                       "updatedAt": "2025-10-14 16:05:47.501",
      //                       "deletedAt": null,
      //                       "slug": "jefe-de-oficina-sectorial"
      //                   },
      //                   "oficina": {
      //                       "uuid": "e211f41d-f484-4441-90b6-85bf127b9606",
      //                       "nombre": "Metropolitana",
      //                       "descripcion": null,
      //                       "activo": true,
      //                       "createdAt": "2024-10-31 16:16:14.701",
      //                       "updatedAt": "2025-10-14 16:05:55.621",
      //                       "deletedAt": null,
      //                       "slug": "metropolitana"
      //                   }
      //               },
      //               {
      //                   "uuid": "b17345ca-b84c-4a11-9d38-4d298fb9c5b6",
      //                   "activo": true,
      //                   "createdAt": "2025-01-15 13:12:26.773",
      //                   "updatedAt": "2025-01-15 13:12:26.773",
      //                   "deletedAt": null,
      //                   "rol": {
      //                       "uuid": "6cca11fd-38aa-4573-b597-d5980f55d305",
      //                       "codigo": "MVO",
      //                       "rol": "Médico Veterinario Oficial",
      //                       "descripcion": "Médico veterinario oficial (división pecuaria)",
      //                       "activo": true,
      //                       "createdAt": "2024-11-05 12:38:07.935",
      //                       "updatedAt": "2025-10-14 16:05:47.638",
      //                       "deletedAt": null,
      //                       "slug": "medico-veterinario-oficial"
      //                   },
      //                   "oficina": {
      //                       "uuid": "da1302d0-e0ef-4a86-bb5a-414774577867",
      //                       "nombre": "Antofagasta",
      //                       "descripcion": null,
      //                       "activo": true,
      //                       "createdAt": "2024-10-31 16:16:12.052",
      //                       "updatedAt": "2025-10-14 16:05:52.919",
      //                       "deletedAt": null,
      //                       "slug": "antofagasta"
      //                   }
      //               },
      //               {
      //                   "uuid": "3906c78d-a92d-43ac-acbf-53411f460231",
      //                   "activo": true,
      //                   "createdAt": "2025-05-22 12:45:11.839",
      //                   "updatedAt": "2025-05-22 12:45:11.839",
      //                   "deletedAt": null,
      //                   "rol": {
      //                       "uuid": "398bc4c4-00ed-49f4-a867-432a114192f3",
      //                       "codigo": "APT",
      //                       "rol": "Administrador Plataforma de Tramites",
      //                       "descripcion": "Administrador Plataforma de Tramites",
      //                       "activo": true,
      //                       "createdAt": "2025-05-22 12:44:14.609",
      //                       "updatedAt": "2025-10-14 16:05:48.202",
      //                       "deletedAt": null,
      //                       "slug": "administrador-plataforma-de-tramites"
      //                   },
      //                   "oficina": {
      //                       "uuid": "2ef40db3-69e8-437e-8ba6-2ba76b836e12",
      //                       "nombre": "Dirección Nacional",
      //                       "descripcion": null,
      //                       "activo": true,
      //                       "createdAt": "2024-10-31 16:16:09.554",
      //                       "updatedAt": "2025-10-14 16:05:48.938",
      //                       "deletedAt": null,
      //                       "slug": "direccion-nacional"
      //                   }
      //               },
      //               {
      //                   "uuid": "c8cc4585-fe8a-467a-a891-7c634cede97d",
      //                   "activo": true,
      //                   "createdAt": "2025-06-10 06:06:05.301",
      //                   "updatedAt": "2025-06-10 06:06:05.301",
      //                   "deletedAt": null,
      //                   "rol": {
      //                       "uuid": "b6d80991-6884-4e72-8ade-556d7403b838",
      //                       "codigo": "STI",
      //                       "rol": "Soporte Tecnologias de la informacion",
      //                       "descripcion": "Soporte Tecnologias de la informacion",
      //                       "activo": true,
      //                       "createdAt": "2025-06-10 06:02:51.941",
      //                       "updatedAt": "2025-10-14 16:05:48.339",
      //                       "deletedAt": null,
      //                       "slug": "soporte-tecnologias-de-la-informacion"
      //                   },
      //                   "oficina": {
      //                       "uuid": "31878483-283f-4ae8-b7df-46af0b2e9410",
      //                       "nombre": "Oficina Nivel Central",
      //                       "descripcion": null,
      //                       "activo": true,
      //                       "createdAt": "2024-10-31 16:16:09.620",
      //                       "updatedAt": "2025-10-14 16:05:49.147",
      //                       "deletedAt": null,
      //                       "slug": "oficina-nivel-central"
      //                   }
      //               },
      //               {
      //                   "uuid": "acfa2b34-6dda-4de1-bf31-d10fa1e55b6c",
      //                   "activo": true,
      //                   "createdAt": "2025-10-10 05:52:43.687",
      //                   "updatedAt": "2025-10-10 05:52:43.687",
      //                   "deletedAt": null,
      //                   "rol": {
      //                       "uuid": "99aa8785-5801-4da4-9e8e-7622f0bfbb7b",
      //                       "codigo": "A-SIRSD",
      //                       "rol": "Administrador Plataforma",
      //                       "descripcion": "Administrador Plataforma SIRSD",
      //                       "activo": true,
      //                       "createdAt": "2025-10-10 05:49:08.178",
      //                       "updatedAt": "2025-11-28 11:26:15.968",
      //                       "deletedAt": null,
      //                       "slug": "administrador-plataforma"
      //                   },
      //                   "oficina": {
      //                       "uuid": "2ef40db3-69e8-437e-8ba6-2ba76b836e12",
      //                       "nombre": "Dirección Nacional",
      //                       "descripcion": null,
      //                       "activo": true,
      //                       "createdAt": "2024-10-31 16:16:09.554",
      //                       "updatedAt": "2025-10-14 16:05:48.938",
      //                       "deletedAt": null,
      //                       "slug": "direccion-nacional"
      //                   }
      //               }
      //           ],
      //           "persona": {
      //               "id": 1030,
      //               "uuid": "cdad2ac3-6545-4329-a3cc-2ff29dd72cb3",
      //               "nombres": "Pruebas",
      //               "apellido1": "Furi",
      //               "apellido2": null,
      //               "nombreSocial": null,
      //               "email": "furipruebas@sag.gob.cl",
      //               "telefono": null,
      //               "createdAt": "2024-11-15 08:47:18",
      //               "updatedAt": "2024-11-15 08:47:18",
      //               "activo": true,
      //               "genero": {
      //                   "id": 7,
      //                   "genero": "Prefiero no responder",
      //                   "createdAt": "2024-08-01 13:34:52",
      //                   "updatedAt": "2024-08-01 13:34:52",
      //                   "activo": true
      //               },
      //               "direcciones": [],
      //               "discapacidades": [],
      //               "documentos": [
      //                   {
      //                       "id": 1206,
      //                       "personaId": 1030,
      //                       "documentoIdentidadTipoId": 1,
      //                       "numeroDocumento": "18193085-3",
      //                       "activo": true,
      //                       "createdAt": "2025-02-05 13:34:21",
      //                       "updatedAt": "2025-02-05 13:34:21",
      //                       "documentoIdentidadTipo": {
      //                           "id": 1,
      //                           "tipoDocumento": "Cedula de identidad (run)",
      //                           "createdAt": "2024-08-01 13:34:50",
      //                           "updatedAt": "2024-08-01 13:34:50",
      //                           "activo": true
      //                       },
      //                       "tipoDocumento": {
      //                           "id": 1,
      //                           "tipoDocumento": "Cedula de identidad (run)",
      //                           "createdAt": "2024-08-01 13:34:50",
      //                           "updatedAt": "2024-08-01 13:34:50",
      //                           "activo": true
      //                       }
      //                   }
      //               ]
      //           }
      //       }
      // ]
      console.log("usuarioEncontrado", usuarioEncontrado)
      if (usuarioEncontrado) {
        usuarioEncontrado ? setUser(usuarioEncontrado.data) : setUser(null);
      }

      console.log(user)
    } catch (error) {
      console.error("Error loading user:", error);
    } finally {
      setLoading(false);
    }
  }

  // const loadUser = async () => {
  //   try {
  //     setLoading(true);
  //     const usuarioEncontrado = await getFuncionarioById(userId);

  //     console.log("usuarioEncontrado", usuarioEncontrado)
  //     if (usuarioEncontrado) {
  //       usuarioEncontrado ? setUser(usuarioEncontrado) : setUser(null);
  //       const userData = await getFuncionarioByEmailUnformatted(usuarioEncontrado.email ?? "");
  //       console.log("userData", userData)
  //       userData ? setUser(userData.data) : setUser(null);
  //     }

      

  //   } catch (error) {
  //     console.error("Error loading user:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Cargando...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <p className="text-lg text-gray-600">Usuario no encontrado</p>
        <Button onClick={() => router.push("/funcionarios-sag")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver al listado
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push("/funcionarios-sag")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: "#004925" }}>
              Detalle de Usuario
            </h1>
            <p className="text-gray-600">
              Visualización de información del usuario
            </p>
          </div>
        </div>
        <Badge
          variant={user.activo ? "default" : "destructive"}
          className="text-base px-4 py-2"
        >
          {user.activo ? "Activo" : "Inactivo"}
        </Badge>
      </div>

      {/* Información Personal */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4" style={{ color: "#004925" }}>
          Información Personal
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-500">
              Nombre Completo
            </label>
            <p className="text-base font-medium">
              {user.persona?.nombres} {user.persona?.apellido1} {user.persona?.apellido2}
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Email
            </label>
            <p className="text-base">{user.persona?.email}</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              RUT
            </label>
            <p className="text-base">{user.persona?.rut ?? "No existe valor en la API"}</p>
          </div>

          {user.persona?.genero && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500">
                Genero
              </label>
              <p className="text-base">{user.persona?.genero.genero}</p>
            </div>
          )}
        </div>
      </Card>

      {/* Información Laboral */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4" style={{ color: "#004925" }}>
          Información Laboral
        </h2>
        <div className="grid grid-cols-1 gap-6">
          <div className="space-y-2">
          
            {
              user.rolesFuncionario?.map((rol:any, index:number) => {
                return (
                  <div key={index} className="border border-gray-300 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-900/50">
                    <div className="grid grid-cols-1 gap-4">
                      
                      {/* Oficina */}
                      <div>
                        <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                          <Building className="h-4 w-4" />
                          Oficina
                        </label>
                        <p className="text-base">{rol.oficina?.nombre}</p>
                      </div>

                      {/* Rol */}
                      <div>
                        <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                          <Briefcase className="h-4 w-4" />
                          Rol
                        </label>
                        <p className="text-base">{rol.rol?.rol}</p>
                      </div>
                    </div>
                  </div>
                )
              })
            }
            </div>


          {/* {user.oficinaSectorial && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500">
                Oficina Sectorial
              </label>
              <p className="text-base">{user.oficinaSectorial}</p>
            </div>
          )} */}

          {/* {user.numeroResolucion && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Número de Resolución
              </label>
              <p className="text-base">{user.numeroResolucion}</p>
            </div>
          )}

          {user.calidadJuridica && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                Calidad Jurídica
              </label>
              <p className="text-base capitalize">{user.calidadJuridica}</p>
            </div>
          )}

          {user.estamento && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500">
                Estamento
              </label>
              <p className="text-base capitalize">{user.estamento}</p>
            </div>
          )}

          {user.otrosFunciones && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500">
                Otras Funciones
              </label>
              <p className="text-base capitalize">
                {user.otrosFunciones.replace(/,/g, ", ")}
              </p>
            </div>
          )} */}
        </div>

        {/* {user.capacitaciones && (
          <div className="mt-6 space-y-2">
            <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <GraduationCap className="h-4 w-4" />
              Capacitaciones
            </label>
            <p className="text-base">{user.capacitaciones}</p>
          </div>
        )} */}
      </Card>

      {/* Perfiles */}
      {user.perfiles && user.perfiles.length > 0 && (
        <Card className="p-6">
          <h2
            className="text-xl font-semibold mb-4"
            style={{ color: "#004925" }}
          >
            Perfiles Asignados
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {user.perfiles.map((perfil) => (
              <div
                key={perfil.id}
                className="border border-border rounded-lg p-4 bg-card"
              >
                <p className="font-medium">{perfil.nombre}</p>
                {perfil.descripcion && (
                  <p className="text-sm text-gray-600 mt-1">
                    {perfil.descripcion}
                  </p>
                )}
                <div className="flex gap-2 mt-2">
                  <Badge variant="outline" className="text-xs">
                    Código: {perfil.codigo}
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    Alcance: {perfil.alcance}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Información del Sistema */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4" style={{ color: "#004925" }}>
          Información del Sistema
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-500">
              Fecha de Creación
            </label>
            <p className="text-base">
              {new Date(user.createdAt).toLocaleDateString("es-CL", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-500">
              Última Actualización
            </label>
            <p className="text-base">
              {new Date(user.updatedAt).toLocaleDateString("es-CL", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>

          {user.deletedAt && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-500">
                Fecha de Eliminación
              </label>
              <p className="text-base text-red-600">
                {new Date(user.deletedAt).toLocaleDateString("es-CL", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
