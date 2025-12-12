"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
import { getFuncionarioByEmailUnformatted, getFuncionarioById } from "../actions/usuarios";

interface UserDetailProps {
  userId: number;
}

export default function UserDetail({ userId }: UserDetailProps) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, [userId]);

  const loadUser = async () => {
    try {
      setLoading(true);
      const usuarioEncontrado = await getFuncionarioById(userId);

      console.log("usuarioEncontrado", usuarioEncontrado)
      if (usuarioEncontrado) {
        usuarioEncontrado ? setUser(usuarioEncontrado) : setUser(null);
        const userData = await getFuncionarioByEmailUnformatted(usuarioEncontrado.email ?? "");
        console.log("userData", userData)
        userData ? setUser(userData.data) : setUser(null);
      }

      

    } catch (error) {
      console.error("Error loading user:", error);
    } finally {
      setLoading(false);
    }
  };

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
        <Button onClick={() => router.push("/usuarios-SAG")}>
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
          <Button variant="outline" onClick={() => router.push("/usuarios-SAG")}>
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

          {user.persona.genero && (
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
            {/* <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Región
            </label>
            <p className="text-base">{user.rolesFuncionario}</p> */}
            {
              user.rolesFuncionario.map((rol) => {
                return (
                  <div className="border border-gray-300 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-900/50">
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
