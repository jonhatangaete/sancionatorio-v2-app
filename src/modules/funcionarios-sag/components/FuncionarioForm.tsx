"use client";

import { useState, useEffect } from "react";
import { Button } from "@/global/components/ui/Button";
import { Input } from "@/global/components/ui/Input";
import { Dialog, DialogContent } from "@/global/components/ui/Dialog";
import { Checkbox } from "@/global/components/ui/Checkbox";
import {
  getFuncionarioIndex,
  getRoles,
  getRolesFuncionarioDB,
  updateUser,
} from "../actions/usuarios";
import { validateRut } from "@/modules/usuarios-SAG/actions/usuarios";
import { CreateUserSAGRequest } from "@/modules/usuarios-SAG/types";
import { useToast } from "@/global/components/ui/Toast";

interface UserFormProps {
  user?: any;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (user: any) => void;
}

interface RolesFuncionario {
  id: string;
  nombre: string;
}

interface Role {
  id: number;
  nombre: string;
  descripcion?: string;
}

export default function FuncionarioForm({
  user,
  isOpen,
  onClose,
  onSubmit,
}: UserFormProps) {
  const [formData, setFormData] = useState<any>({
    email: "",
    fullName: "",
    firstSurname: "",
    secondSurname: "",
    oficinaUUID: "",
    codigoRegion: "",
    rolesIds: [],
    active: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [rolesFuncionario, setRolesFuncionario] = useState<any[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const { addToast } = useToast();


  useEffect(() => {
    loadRoles();
  }, []);

  useEffect(() => {
    const loadData = async () => {
      if (isOpen) {
        setSelectedRoleIds([]);
        setLoading(true);
        setIsLoadingRoles(true);
        
        try {
          if (user) {
            await loadRolesFuncionario(user.personaId);

            setFormData({
              email: user.persona?.email,
              fullName: user.persona?.nombres,
              firstSurname: user.persona?.apellido1,
              secondSurname: user.persona?.apellido2,
              oficinaUUID: "",
              codigoRegion: "",
              rolesIds: user.roles?.map((p: any) => p.id) || [],
              active: user.activo,
            });
          }
        } catch (error) {
          addToast({
            title: "Error",
            description: `Error al cargar los datos del usuario.`,
            variant: "destructive",
          })
        } finally {
          setLoading(false);
          setIsLoadingRoles(false);
        }
      }
    };

    loadData();
  }, [isOpen]);


  const loadFuncionario = async () => {
    try {
      const response = await getFuncionarioIndex({ localId: user.localId });
      setFormData((prev: any) => ({
        ...prev,
        fullName: response.fullName || "",
        firstSurname: response.firstSurname || "",
        secondSurname: response.secondSurname || "",
      }));
    } catch (error) {
      addToast({
        title: "Error",
        description: `Error al cargar la información del funcionario.`,
        variant: "destructive",
      })
    }
  };

  const loadRoles = async () => {
    try {
      const response = await getRoles();
      setRoles(response.data);
    } catch (error) {
      addToast({
        title: "Error",
        description: `Error al cargar los roles.`,
        variant: "destructive",
      })
    }
  };

  const loadRolesFuncionario = async (personaId: number) => {
    try {
      const response = await getRolesFuncionarioDB(personaId);
      if (response) {
        setRolesFuncionario(response);
      }
    } catch (error) {
      addToast({
        title: "Error",
        description: `Error al cargar los roles del funcionario.`,
        variant: "destructive",
      })
    }
  };

  const validateField = (name: string, value: string): string => {
    switch (name) {
      case "email":
        if (!value.endsWith("@sag.gob.cl")) {
          return "El email debe ser institucional (@sag.gob.cl)";
        }
        break;
      case "rut":
        if (!validateRut(value)) {
          return "RUT inválido";
        }
        break;
      case "fullName":
      case "firstSurname":
      case "secondSurname":
        if (!/^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ\s]+$/.test(value)) {
          return "Solo se permiten letras y espacios";
        }
        if (value.length > 50) {
          return "Máximo 50 caracteres";
        }
        break;
    }
    return "";
  };

  const handleInputChange = (name: string, rawValue: string) => {
    let value = rawValue;
    if (name === "rut") {
      value = rawValue;
    }

    setFormData((prev: any) => ({ ...prev, [name]: value }));

    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleClose = () => {
    setSelectedRoleIds([]);
    setRolesFuncionario([]);
    setFormData({
      email: "",
      fullName: "",
      firstSurname: "",
      secondSurname: "",
      oficinaUUID: "",
      codigoRegion: "",
      rolesIds: [],
      active: true,
    });
    onClose();
  };

  const handleRoleToggle = (roleId: number) => {
    setSelectedRoleIds((prev) => {
      if (prev.includes(roleId)) {
        return prev.filter((id) => id !== roleId);
      } else {
        return [...prev, roleId];
      }
    });
  };

  useEffect(() => {
    setFormData((prev: any) => ({
      ...prev,
      rolesIds: selectedRoleIds,
    }));
  }, [selectedRoleIds]);

  useEffect(() => {
    const rolesIds = rolesFuncionario.map((role: any) => role.id);
    setSelectedRoleIds(rolesIds);
  }, [rolesFuncionario]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Campos requeridos
    if (!formData.email) newErrors.email = "Email requerido";
    // Validaciones específicas
    Object.keys(formData).forEach((key) => {
      const value = formData[key as keyof CreateUserSAGRequest] as string;
      if (value) {
        const error = validateField(key, value);
        if (error) newErrors[key] = error;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      let result: any;

      if (user) {
        const formDataUpdated = {
          ...formData,
          id: user.localId,
          personaId: user.personaId,
          params: {
            id: user.localId,
          },
        };

        result = await updateUser(user.localId, formDataUpdated);
      }

      onSubmit(result);
      handleClose();
    } catch (error) {
      addToast({
        title: "Error",
        description: `Error al guardar el los cambios.`,
        variant: "destructive",
      })
      setErrors({
        submit:
          error instanceof Error ? error.message : "Error al guardar usuario",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onClose={handleClose} maxWidth="4xl">
      <DialogContent className="p-0 overflow-hidden">
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          {/* Header */}
          <div className="shrink-0 p-6 border-b flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              {user ? "Editar Usuario" : "Crear Nuevo Usuario"}
            </h2>
            <div className="flex gap-3">
              <Button 
                type="button" 
                variant="outline" 
                onClick={handleClose}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Guardando..." : user ? "Actualizar" : "Crear"}
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-auto p-6 space-y-6">
            {errors.submit && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {errors.submit}
              </div>
            )}

            {/* Información Personal */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Información Personal
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-400 mb-1">
                    Email Institucional *
                  </label>
                  <div className="flex">
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        handleInputChange("email", e.target.value)
                      }
                      placeholder="usuario@sag.gob.cl"
                      className={errors.email ? "border-red-500" : ""}
                      readOnly={true}
                    />
                    
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-400">
                    Nombre 
                  </label>
                  <div 
                    className="flex items-center border border-gray-200 rounded-md px-3 bg-white dark:bg-black dark:border-gray-700">
                    <p className="text-sm text-gray-900 dark:text-gray-300 py-2">
                    {user?.persona?.nombres || '-'} {user?.persona?.apellido1 || ''} {user?.persona?.apellido2  || ''}
                    </p>
                  </div>                
                </div>
              </div>
            </div>

            {/* Perfiles */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Roles * (Seleccionar al menos uno)
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 border border-gray-200 rounded-md p-3">
                {isLoadingRoles ? (
                  <div className="flex items-center ml-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
                      Cargando roles...
                    </span>
                  </div>
                ) : (
                  roles.map((rol) => {
                    const isChecked = selectedRoleIds.includes(rol.id);
                    return (
                      <div
                        key={rol.id}
                        className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 hover:text-gray-500"
                      >
                        <Checkbox
                          checked={isChecked}
                          onChange={() => handleRoleToggle(rol.id)}
                          disabled={isLoadingRoles}
                        />
                        <div className="flex-1">
                          <p className="font-medium text-sm">{rol.nombre}</p>
                          <p className="text-xs text-gray-500">
                            {rol.descripcion}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}