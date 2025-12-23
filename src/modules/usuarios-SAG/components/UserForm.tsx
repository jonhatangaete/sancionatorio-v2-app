"use client";

import { useState, useEffect } from "react";
import { Button } from "@/global/components/ui/Button";
import { Input } from "@/global/components/ui/Input";
import { Select } from "@/global/components/ui/Select";
import { Dialog, DialogContent } from "@/global/components/ui/Dialog";
import { Checkbox } from "@/global/components/ui/Checkbox";
import { 
  User,
  Profile, 
  Region,
  UserSAG,
  CreateUserSAGRequest,
  UserSAGByEmail
} from "../types";
import { createUser, formatRut, getFuncionarioByEmail, getRegions, getRoles, getRolesFuncionario, getRolesFuncionarioDB, updateUser, validateRut } from "../actions/usuarios";
import { getOficinas } from "../actions/oficinas";
import { useToast } from "@/global/components/ui/Toast";
interface UserFormProps {
  user?: UserSAG;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (user: User) => void;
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

export default function UserForm({ user, isOpen, onClose, onSubmit }: UserFormProps) {
  const [formData, setFormData] = useState<CreateUserSAGRequest>({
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
  const [regions, setRegions] = useState<Region[]>([]);
  const [userFormated, setUserFormated] = useState<UserSAGByEmail | null>(null);
  const [oficinasFuncionario, setOficinasFuncionario] = useState<any[]>([]);
  const [oficinas, setOficinas ] = useState<any[]>([]);
  const [rolesFuncionario, setRolesFuncionario] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
  const [loadingFindFuncionario, setLoadingFindFuncionario] = useState(false);
  const [isFindedFuncionario, setIsFindedFuncionario] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setSelectedRoleIds([]);
      try {
        setLoading(true);
        loadRoles();
        loadRegions();
        loadOficinas();
        
        if (user) {
          getUserByEmail(user.email);
          loadRolesFuncionario(user.personaId ?? 0);
          setFormData({
            email: user.email ,
            fullName: user.fullName,
            firstSurname: user.firstSurname,
            secondSurname: user.secondSurname,
            oficinaUUID: user.oficinaUUID,
            codigoRegion: user.codigoRegion,
            rolesIds: user.roles?.map(p => p.id) || [],
            active: user.active,
          });
        } else {
          resetForm();
        }
      }  catch (error) {
        addToast({
          title: "Error",
          description: "Error cargando datos del formulario",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }
  }, [isOpen, user]);

  const getUserByEmail = async (email: string) => {
    try {
      const response = await getFuncionarioByEmail(email);
      setUserFormated(response.data);
      if (response?.data?.rolesFuncionario) {
        setOficinasFuncionario(response?.data?.rolesFuncionario);
      }
    } catch (error) {
      addToast({
        title: "Error",
        description: "Error cargando usuario",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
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
    setRolesFuncionario([]);
    setOficinasFuncionario([]);
    setSelectedRoleIds([]);
    setUserFormated(null);
    setErrors({});
  };

  const loadRegions = async () => {
    try {
      const response = await getRegions();
      setRegions(response.data);
    } catch (error) {
      addToast({
        title: "Error",
        description: "Error cargando regiones",
        variant: "destructive",
      });
    }
  };

  const loadOficinas = async () => {
    try {
      const response = await getOficinas();
      if (response.success) {
        setOficinas(response.data);
      }
    } catch (error) {
      addToast({
        title: "Error",
        description: "Error cargando oficinas",
        variant: "destructive",
      });
    }
  };

  const loadRoles = async () => {
    try {
      const response = await getRoles();
      setRoles(response.data);
    } catch (error) {
      addToast({
        title: "Error",
        description: "Error cargando roles",
        variant: "destructive",
      });
    }
  }

  const loadRolesFuncionario = async (personaId: number) => {
    try {
      const response = await getRolesFuncionarioDB(personaId);
      if (response) {
        setRolesFuncionario(response);
        const rolesIds = response.map((role: any) => role.id);
        setSelectedRoleIds(rolesIds);
        setFormData({
          ...formData,
          rolesIds: rolesIds
        })
      }
    } catch (error) {
      addToast({
        title: "Error",
        description: "Error cargando roles del funcionario",
        variant: "destructive",
      });
    }
  }

  const validateField = (name: string, value: string): string => {
    switch (name) {
      case 'email':
        if (!value.endsWith('@sag.gob.cl')) {
          return 'El email debe ser institucional (@sag.gob.cl)';
        }
        break;
      case 'rut':
        if (!validateRut(value)) {
          return 'RUT inválido';
        }
        break;
      case 'fullName':
      case 'firstSurname':
      case 'secondSurname':
        if (!/^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ\s]+$/.test(value)) {
          return 'Solo se permiten letras y espacios';
        }
        if (value.length > 50) {
          return 'Máximo 50 caracteres';
        }
        break;
    }
    return '';
  };

  const handleInputChange = (name: string, value: string) => {
    if (name === 'rut') {
      value = formatRut(value);
    }

    setFormData(prev => ({ ...prev, [name]: value }));

    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleRegionChange = (codigoRegion: string) => {
    const region = regions.find(r => r.codigoRegion === codigoRegion);
    if (region) {
      setFormData(prev => ({
        ...prev,
        codigoRegion,
        nombreRegion: region.nombreRegion,
      }));
    }
  };

  const handleRoleToggle = (roleId: number) => {
    setFormData(prev => ({
      ...prev,
      rolesIds: prev.rolesIds.includes(roleId)
        ? prev.rolesIds.filter(id => id !== roleId)
        : [...prev.rolesIds, roleId]
    }))

    setSelectedRoleIds(prev => {
      if (prev.includes(roleId)) {
        return prev.filter(id => id !== roleId);
      } else {
        return [...prev, roleId];
      }
    });
    

  };

  const handleFindEmail = async (key: string, value: string) => {
    if (!value.endsWith('@sag.gob.cl')) {
      setErrors(prev => ({ ...prev, email: 'El email debe ser institucional (@sag.gob.cl)' }));
      setIsFindedFuncionario(false);
      return;
    }

    if (!user) {
      try {
        setLoadingFindFuncionario(true);
        const response = await getFuncionarioByEmail(value);
        
        if (response?.data) {
          setFormData(prev => ({
            ...prev,
            fullName: response.data.persona?.nombres || '',
            firstSurname: response.data.persona?.apellido1 || '',
            secondSurname: response.data.persona?.apellido2 || '',
            personaId: response.data.personaId || 0,
            active: true,
          }));
          setIsFindedFuncionario(true);
          
          // Clear any previous email error
          setErrors(prev => ({ ...prev, email: '' }));
        } else {
          setIsFindedFuncionario(false);
          setErrors(prev => ({ ...prev, email: 'No se encontró un funcionario con este correo' }));
        }
      } catch (error) {
        addToast({
          title: "Error",
          description: "Error al buscar el funcionario",
          variant: "destructive",
        });
        setIsFindedFuncionario(false);
        setErrors(prev => ({ ...prev, email: 'Error al buscar el funcionario' }));
      } finally {
        setLoadingFindFuncionario(false);
      }
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Campos requeridos
    if (!formData.email) newErrors.email = 'Email requerido';
    if (!formData.fullName) newErrors.nombre = 'Nombre requerido';
    if (!formData.firstSurname) newErrors.primerApellido = 'Primer apellido requerido';
    if (!formData.secondSurname) newErrors.segundoApellido = 'Segundo apellido requerido';


    // Validaciones específicas
    Object.keys(formData).forEach(key => {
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
      let result: User;

      if (user) {
        const formDataUpdated = {
          ...formData,
          id: user.id,
          personaId: user.personaId,
          params: {
            id: user.id
          }
        }
        result = await updateUser(user.id, formDataUpdated);
      } else {
        result = await createUser(formData);
      }

      onSubmit(result);
      onClose();
    } catch (error) {
      addToast({
        title: "Error",
        description: "Error al guardar usuario",
        variant: "destructive",
      });
      setErrors({ submit: error instanceof Error ? error.message : 'Error al guardar usuario' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onClose={onClose} maxWidth="4xl">
      <DialogContent className="p-0 overflow-hidden">
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          {/* Header */}
          <div className="shrink-0 p-6 border-b flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              {user ? 'Editar Usuario' : 'Crear Nuevo Usuario'}
            </h2>
            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Guardando...' : user ? 'Actualizar' : 'Crear'}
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
              <h3 className="text-lg font-medium text-gray-900">Información Personal</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Institucional *
                  </label>
                  <div className="flex">
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      onBlur={(e) => handleFindEmail('email', e.target.value)}
                      placeholder="usuario@sag.gob.cl"
                      className={errors.email ? 'border-red-500' : ''}
                    />
                    {loadingFindFuncionario && (
                      <div className="flex items-center ml-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span className="ml-2 text-sm text-gray-600">Buscando funcionario...</span>
                      </div>
                    )}
                    {!loadingFindFuncionario && isFindedFuncionario && formData.email && (
                      <div className="flex items-center ml-2">
                        <svg className="h-4 w-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="ml-1 text-sm text-green-600">Funcionario encontrado</span>
                      </div>
                    )}
                    {!loadingFindFuncionario && !isFindedFuncionario && formData.email && formData.email.endsWith('@sag.gob.cl') && (
                      <div className="flex items-center ml-2">
                        <svg className="h-4 w-4 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <span className="ml-1 text-sm text-yellow-600">Verificando funcionario...</span>
                      </div>
                    )}
                  </div>
                  {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}

                </div>

              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre *
                  </label>
                  <Input
                    value={formData.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    placeholder="Nombre"
                    className={errors.fullName ? 'border-red-500' : ''}
                  />
                  {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Primer Apellido *
                  </label>
                  <Input
                    value={formData.firstSurname}
                    onChange={(e) => handleInputChange('firstSurname', e.target.value)}
                    placeholder="Primer apellido"
                    className={errors.firstSurname ? 'border-red-500' : ''}
                  />
                  {errors.firstSurname && <p className="text-red-500 text-sm mt-1">{errors.firstSurname}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Segundo Apellido *
                  </label>
                  <Input
                    value={formData.secondSurname ?? ''}
                    onChange={(e) => handleInputChange('secondSurname', e.target.value)}
                    placeholder="Segundo apellido"
                    className={errors.secondSurname ? 'border-red-500' : ''}
                  />
                  {errors.secondSurname && <p className="text-red-500 text-sm mt-1">{errors.secondSurname}</p>}
                </div>
              </div>
            </div>

            {/* Información Laboral */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Información Laboral</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Región *
                  </label>
                  <Select
                    value={formData.codigoRegion}
                    onChange={(e) => handleInputChange('codigoRegion', e.target.value)}
                    className={errors.codigoRegion ? 'border-red-500' : ''}
                  >
                    <option value="">Seleccione una región</option>
                    {regions.map(region => (
                      <option key={region.codigoRegion} value={region.codigoRegion}>
                        {region.nombreRegion} ({region.abreviaturaRegion})
                      </option>
                    ))}
                    </Select>
                  {errors.codigoRegion && <p className="text-red-500 text-sm mt-1">{errors.codigoRegion}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Oficina Sectorial
                  </label>
                  <Select
                    value={formData.oficinaUUID}
                    onChange={(e) => handleInputChange('oficinaUUID', e.target.value)}
                    className={errors.oficinaUUID ? 'border-red-500' : ''}
                  >
                    <option value="">Seleccione una oficina sectorial</option>
                    {oficinas.map((oficina, index) => (
                      <option key={index} value={oficina.uuid}>
                        {oficina.nombre}
                      </option>
                    ))}
                  </Select>
                  {errors.oficinaUUID && <p className="text-red-500 text-sm mt-1">{errors.oficinaUUID}</p>}
                </div>

                </div>

            </div>

            {/* Perfiles */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Roles * (Seleccionar al menos uno)</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 border border-gray-200 rounded-md p-3">
                {
                  loading ? (
                      <div className="flex items-center ml-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span className="ml-2 text-sm text-gray-600">Buscando roles...</span>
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
                      />
                      <div className="flex-1">
                        <p className="font-medium text-sm">{rol.nombre}</p>
                        <p className="text-xs text-gray-500">{rol.descripcion}</p>
                      </div>
                    </div>
                  )
                })
              )
            }


  
              </div>

            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}