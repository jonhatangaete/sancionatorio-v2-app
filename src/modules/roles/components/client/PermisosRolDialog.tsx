"use client";

import React, { useState, useEffect } from "react";
import { Dialog } from "@/global/components/ui/Dialog";
import { Button } from "@/global/components/ui/Button";
import { Checkbox } from "@/global/components/ui/Checkbox";
import { Alert, AlertDescription } from "@/global/components/ui/Alert";
import { Collapsible } from "@/global/components/ui/Collapsible";
import { Badge } from "@/global/components/ui/Badge";
import { Rol } from "../../actions/roles";
import {
  getPermisosPorModulo,
  asignarPermisosARol,
  getPermisosDeRol,
  Permiso,
} from "../../actions/permisos";
import { ChevronDown, ChevronRight, Users, Shield } from "lucide-react";
import { ToastAction, useToast } from "@/global/components/ui/Toast";

interface PermisosRolDialogProps {
  open: boolean;
  onClose: () => void;
  rol: Rol | null;
  onSuccess: () => void;
}

interface PermisoConEstado extends Permiso {
  seleccionado: boolean;
}

export function PermisosRolDialog({
  open,
  onClose,
  rol,
  onSuccess,
}: PermisosRolDialogProps) {
  const [permisosPorModulo, setPermisosPorModulo] = useState<{
    [modulo: string]: PermisoConEstado[];
  }>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modulosAbiertos, setModulosAbiertos] = useState<{
    [modulo: string]: boolean;
  }>({});
  const { addToast } = useToast();

  useEffect(() => {
    if (open && rol) {
      cargarPermisos();
    }
  }, [open, rol]);

  const cargarPermisos = async () => {
    if (!rol) return;

    try {
      setLoading(true);
      setError(null);

      const [permisosResponse, permisosRolResponse] = await Promise.all([
        getPermisosPorModulo(),
        getPermisosDeRol(rol.id).catch(() => ({ data: { permisos: [] } })),
      ]);

      let permisosDelRol = [];

      if (permisosRolResponse.data?.permisos) {
        permisosDelRol = permisosRolResponse.data.permisos;
      } else if (permisosRolResponse.data?.rol?.permisos) {
        permisosDelRol = permisosRolResponse.data.rol.permisos;
      }

      const permisosAsignados = new Set();

      permisosDelRol.forEach((permiso: any) => {
        let concedido = true;

        if (permiso.concedido !== undefined) {
          concedido = permiso.concedido;
        } else if (permiso.$pivot?.concedido !== undefined) {
          concedido = permiso.$pivot.concedido;
        } else if (permiso.pivot?.concedido !== undefined) {
          concedido = permiso.pivot.concedido;
        } else if (permiso.pivot_concedido !== undefined) {
          concedido = permiso.pivot_concedido;
        }

        if (concedido === true || concedido === 1) {
          permisosAsignados.add(Number(permiso.id));
        }
      });

      const permisosConEstado: { [modulo: string]: PermisoConEstado[] } = {};

      Object.entries(permisosResponse.data).forEach(([modulo, permisos]) => {
        permisosConEstado[modulo] = permisos.map((permiso) => ({
          ...permiso,
          seleccionado: permisosAsignados.has(permiso.id),
        }));
      });

      setPermisosPorModulo(permisosConEstado);

      const modulosAbiertosPorDefecto: { [modulo: string]: boolean } = {};
      Object.keys(permisosConEstado).forEach((modulo) => {
        modulosAbiertosPorDefecto[modulo] = true;
      });
      setModulosAbiertos(modulosAbiertosPorDefecto);
    } catch (err) {
      setError("Error al cargar los permisos");
    } finally {
      setLoading(false);
    }
  };

  const toggleModulo = (modulo: string) => {
    setModulosAbiertos((prev) => ({
      ...prev,
      [modulo]: !prev[modulo],
    }));
  };

  const togglePermiso = (modulo: string, permisoId: number) => {
    setPermisosPorModulo((prev) => ({
      ...prev,
      [modulo]: prev[modulo].map((permiso) =>
        permiso.id === permisoId
          ? { ...permiso, seleccionado: !permiso.seleccionado }
          : permiso,
      ),
    }));
  };

  const toggleTodosEnModulo = (modulo: string, seleccionar: boolean) => {
    setPermisosPorModulo((prev) => ({
      ...prev,
      [modulo]: prev[modulo].map((permiso) => ({
        ...permiso,
        seleccionado: seleccionar,
      })),
    }));
  };

  const handleSave = async () => {
    if (!rol) return;

    // Verificar si el rol está inactivo
    if (rol.activo === false) {
      setError("No se pueden asignar permisos a un rol inactivo.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const permisosParaEnviar = Object.values(permisosPorModulo)
        .flat()
        .map((permiso) => ({
          permisoId: permiso.id,
          concedido: permiso.seleccionado,
        }));

      const permisosData = {
        permisos: permisosParaEnviar,
      };

      await asignarPermisosARol(rol.id, permisosData);

      addToast({
        title: "Permisos actualizados",
        description: "Los permisos del rol se han guardado correctamente.",
        variant: "success",
      });

      await cargarPermisos();
      onSuccess();
      onClose(); // Cerrar el modal después de guardar
    } catch (err) {
      setError("Error al guardar los permisos");
      addToast({
        title: "Error al guardar permisos",
        description: "Hubo un problema al guardar los permisos del rol.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const contarPermisosSeleccionados = (
    modulo: string,
  ): { seleccionados: number; total: number } => {
    const permisos = permisosPorModulo[modulo] || [];
    return {
      seleccionados: permisos.filter((p) => p.seleccionado).length,
      total: permisos.length,
    };
  };

  const totalPermisosSeleccionados = Object.values(permisosPorModulo)
    .flat()
    .filter((p) => p.seleccionado).length;

  const totalPermisos = Object.values(permisosPorModulo).flat().length;

  return (
    <Dialog open={open} onClose={onClose} size="xl">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Shield className="h-6 w-6 text-blue-600" />
          <div>
            <h2 className="text-xl font-semibold">Gestionar Permisos</h2>
            <p className="text-sm text-muted-foreground">
              Asignar permisos al rol: <strong>{rol?.nombre}</strong>
            </p>
          </div>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">
                Permisos seleccionados:
              </span>
            </div>
            <Badge variant="secondary">
              {totalPermisosSeleccionados} de {totalPermisos}
            </Badge>
          </div>
          {rol && !rol.activo && (
            <div className="mt-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded">
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                <strong>Rol inactivo:</strong> Los permisos se muestran solo
                para consulta. No se pueden realizar modificaciones.
              </p>
            </div>
          )}
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2">Cargando permisos...</span>
          </div>
        ) : (
          <div className="space-y-4 max-h-[500px] overflow-y-auto overflow-x-hidden">
            {Object.entries(permisosPorModulo).map(([modulo, permisos]) => {
              const { seleccionados, total } =
                contarPermisosSeleccionados(modulo);
              const todosMarcados = seleccionados === total && total > 0;
              const algunosMarcados =
                seleccionados > 0 && seleccionados < total;

              return (
                <div key={modulo} className="border rounded-lg">
                  <Collapsible
                    open={modulosAbiertos[modulo]}
                    onToggle={() => toggleModulo(modulo)}
                  >
                    <Collapsible.Trigger className="w-full">
                      <div className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800">
                        <div className="flex items-center gap-3">
                          {modulosAbiertos[modulo] ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                          <h3 className="font-medium capitalize">{modulo}</h3>
                          <Badge
                            variant={
                              seleccionados > 0 ? "default" : "secondary"
                            }
                          >
                            {seleccionados}/{total}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleTodosEnModulo(modulo, !todosMarcados);
                            }}
                            disabled={rol?.activo === false}
                          >
                            {todosMarcados ? "Desmarcar todos" : "Marcar todos"}
                          </Button>
                        </div>
                      </div>
                    </Collapsible.Trigger>

                    <Collapsible.Content>
                      <div className="px-4 pb-4 space-y-2">
                        {permisos.map((permiso) => (
                          <div
                            key={permiso.id}
                            className="flex items-start gap-3 p-3 border rounded hover:bg-gray-50 dark:hover:bg-gray-800 min-w-0"
                          >
                            <Checkbox
                              checked={permiso.seleccionado}
                              onChange={() => {
                                togglePermiso(modulo, permiso.id);
                              }}
                              disabled={rol?.activo === false}
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start gap-2 flex-wrap">
                                <span
                                  className="font-medium break-words text-sm leading-tight cursor-help"
                                  title={permiso.nombre}
                                >
                                  {permiso.nombre.length > 35
                                    ? `${permiso.nombre.substring(0, 35)}...`
                                    : permiso.nombre}
                                </span>
                                <Badge
                                  variant="outline"
                                  size="sm"
                                  className="flex-shrink-0"
                                >
                                  {permiso.accion}
                                </Badge>
                              </div>
                              {permiso.descripcion && (
                                <p className="text-sm text-muted-foreground mt-1 break-words">
                                  {permiso.descripcion}
                                </p>
                              )}
                              <p className="text-xs text-muted-foreground mt-1 break-words">
                                Código: {permiso.codigo}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Collapsible.Content>
                  </Collapsible>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            {rol?.activo === false ? "Cerrar" : "Cancelar"}
          </Button>
          {rol?.activo !== false && (
            <Button onClick={handleSave} disabled={loading || saving}>
              {saving ? "Guardando..." : "Guardar Permisos"}
            </Button>
          )}
        </div>
      </div>
    </Dialog>
  );
}
