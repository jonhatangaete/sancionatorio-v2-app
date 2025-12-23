"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/global/components/ui/Button";
import { Badge } from "@/global/components/ui/Badge";
import { Card } from "@/global/components/ui/Card";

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
import { getEstadoFuncionarioDB, getFuncionariosSAG } from "../actions/usuarios";
import { getFuncionarioByEmailUnformatted } from "@/modules/usuarios-SAG/actions/usuarios";
import { useToast } from "@/global/components/ui/Toast";

interface UserDetailProps {
  email: string;
}
interface Documento {
  numeroDocumento: string;
  tipoDocumento: string;
}

const documentoDefault = {
  numeroDocumento: "No encontrado",
  tipoDocumento: "Identificación"
}

export default function FuncionarioDetalle({ email }: UserDetailProps) {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const emailParametro = searchParams.get("email");
  const [documento, setDocumento] = useState<Documento>(documentoDefault);
  const [documentoEncontrado, setDocumentoEncontrado] = useState<boolean>(true);
  const [isLoadingEstado, setIsLoadingEstado] = useState<boolean>(false);
  const [estado, setEstado] = useState<boolean>(false);
  const { addToast } = useToast();
  useEffect(() => {
    loadUsuario();
  }, [emailParametro]);

  useEffect(() => {
    if (emailParametro) {
      loadUsuario();
    }
  }, [emailParametro]);

  const loadEstado = async (personaId: number) => {
    const estado = await getEstadoFuncionarioDB(personaId)

    if (estado.success) {
      
      setEstado(estado.estado)
    } else {
      setEstado(false)
    }
  }



  const loadUsuario = async () => {
    try {
      setLoading(true);
      setDocumentoEncontrado(false)
      const usuarioEncontrado = await getFuncionarioByEmailUnformatted(emailParametro ?? "")
      const data = usuarioEncontrado.data

      const documentos = data?.persona?.documentos || [];

      if (documentos.length > 0) {
        const primerDocumento = documentos[0];
        setDocumento({
          numeroDocumento: primerDocumento.numeroDocumento,
          tipoDocumento: primerDocumento.tipoDocumento?.tipoDocumento || 
                        primerDocumento.documentoIdentidadTipo?.tipoDocumento || 
                        "Identificación",
        });
        setDocumentoEncontrado(true);
      } else {
        setDocumento(documentoDefault);
        setDocumentoEncontrado(false);
      }
      if (usuarioEncontrado) {
        setUser(usuarioEncontrado.data),
        loadEstado(usuarioEncontrado.data.personaId)
      } else {
        setUser(null)
      }
    } catch (error) {
      addToast({
        title: "Error",
        description: "Error al cargar el usuario",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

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
        {isLoadingEstado ? (
          <div>Cargando estado...</div>
        ) : (
          <Badge
            variant={estado ? "default" : "destructive"}
            className="text-base px-4 py-2"
          >
            {estado ? "Activo" : "Inactivo"}
          </Badge>          
          )}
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
              {documento?.tipoDocumento}
            </label>
            <p className="text-base">{documento?.numeroDocumento}</p>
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
        </div>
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
