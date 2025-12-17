"use client";

import { useState, useEffect } from "react";
import { Button } from "@/global/components/ui/Button";
import { Input } from "@/global/components/ui/Input";
import { Select } from "@/global/components/ui/Select";
import { Dialog, DialogContent } from "@/global/components/ui/Dialog";
import { Checkbox } from "@/global/components/ui/Checkbox";
import { getRoles, getRolesFuncionarioDB, updateUser } from "../actions/usuarios";
// import { 
//   User, 
//   CreateUserRequest, 
//   Profile, 
//   Region,
//   CALIDAD_JURIDICA_OPTIONS,
//   ESTAMENTO_OPTIONS,
//   OTRAS_FUNCIONES_OPTIONS,
//   UserSAG,
//   CreateUserSAGRequest,
//   UserSAGByEmail
// } from "../types";
// import { createUser, formatRut, getFuncionarioByEmail, getRegions, getRoles, getRolesFuncionario, getRolesFuncionarioDB, updateUser, validateRut } from "../actions/usuarios";
// import { getOficinas } from "../actions/oficinas";
// import { profileService } from "../../perfiles/services/profileService";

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

export default function FuncionarioForm({ user, isOpen, onClose, onSubmit }: UserFormProps) {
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
  // const [regions, setRegions] = useState<Region[]>([]);
  // const [regions, setRegions] = useState<Region[]>([
  //   {
  //           "codigoRegion": "01",
  //           "nombreRegion": "Tarapacá",
  //           "abreviaturaRegion": "TPCA",
  //           "latitud": -20.09900500598907,
  //           "longitud": -69.49871502451182
  //       },
  //       {
  //           "codigoRegion": "02",
  //           "nombreRegion": "Antofagasta",
  //           "abreviaturaRegion": "ANTOF",
  //           "latitud": -22.99149159101627,
  //           "longitud": -69.23510960078976
  //       },
  // ]);
  // const [userFormated, setUserFormated] = useState<UserSAGByEmail | null>(null);
  // const [oficinasFuncionario, setOficinasFuncionario] = useState<any[]>([]);
  // const [oficinas, setOficinas ] = useState<any[]>([]);
  // const [oficinas, setOficinas ] = useState<any[]>([
  //   {
  //           "uuid": "2ef40db3-69e8-437e-8ba6-2ba76b836e12",
  //           "nombre": "Dirección Nacional",
  //           "descripcion": null,
  //           "activo": true,
  //           "createdAt": "2024-10-31 16:16:09.554",
  //           "updatedAt": "2025-10-14 16:05:48.938",
  //           "deletedAt": null,
  //           "slug": "direccion-nacional"
  //       },
  //       {
  //           "uuid": "31878483-283f-4ae8-b7df-46af0b2e9410",
  //           "nombre": "Oficina Nivel Central",
  //           "descripcion": null,
  //           "activo": true,
  //           "createdAt": "2024-10-31 16:16:09.620",
  //           "updatedAt": "2025-10-14 16:05:49.147",
  //           "deletedAt": null,
  //           "slug": "oficina-nivel-central"
  //       },
  // ]);
  const [rolesFuncionario, setRolesFuncionario] = useState<any[]>([]);
  // const [profiles, setProfiles] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
  const [loadingFindFuncionario, setLoadingFindFuncionario] = useState(false);
  const [isFindedFuncionario, setIsFindedFuncionario] = useState(false);

  useEffect(() => {
  console.log("FORM DATA", formData);
}, [formData]);

useEffect(() => {
  loadRoles();
}, []);


  useEffect(() => {
    if (isOpen) {
      setSelectedRoleIds([]);
      try {
        setLoading(true);
        // loadRoles();
        // loadRegions();
        // loadOficinas();
        //   loadProfiles();
        console.log("User", user)
        if (user) {
          // getUserByEmail(user.email);
          console.log("PersonaId", user.personaId)
          loadRolesFuncionario(user.personaId);
          
          console.log(user.roles)
          
          setFormData({
            email: user.persona?.email ,
            fullName: user.persona?.nombres,
            firstSurname: user.persona?.apellido1,
            secondSurname: user.persona?.apellido2,
            oficinaUUID: "",
            codigoRegion: "",
            rolesIds: user.roles?.map(p => p.id) || [],
            active: user.activo,
          });

          console.log("FormData", formData)
          // if (userFormated) {}
        } else {
          // resetForm();
        }
      }  catch (error) {
        console.error("Error loading data:", error);
      } finally {
        setLoading(false);
      }
    }
  }, [isOpen]);

  // const getUserByEmail = async (email: string) => {
  //   try {
  //     const response = await getFuncionarioByEmail(email);
  //     setUserFormated(response.data);
  //     if (response?.data?.rolesFuncionario) {
  //       setOficinasFuncionario(response?.data?.rolesFuncionario);
  //     }
  //   } catch (error) {
  //     console.error("Error loading user:", error);
  //   }
  // };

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
    // setRolesFuncionario([]);
    // setOficinasFuncionario([]);
    setSelectedRoleIds([]);
    // setUserFormated(null);
    setErrors({});
  };

  // const loadRegions = async () => {
  //   try {
  //     const response = await getRegions();
  //     setRegions(response.data);
  //   } catch (error) {
  //     console.error("Error loading regions:", error);
  //   }
  // };

  // const loadOficinas = async () => {
  //   try {
  //     const response = await getOficinas();
  //     if (response.success) {
  //       setOficinas(response.data);
  //     }
  //   } catch (error) {
  //     console.error("Error loading oficinas:", error);
  //   }
  // };

  const loadRoles = async () => {
    try {
      const response = await getRoles();
      setRoles(response.data);
    } catch (error) {
      console.error("Error loading roles:", error); // Log added for debugging
    }
  }

  const loadRolesFuncionario = async (personaId: number) => {
    try {
      const response = await getRolesFuncionarioDB(personaId);
      if (response) {
        console.log("Roles funcionario", response);
        setRolesFuncionario(response);
        const rolesIds = response.map((role: any) => role.id);
        // setSelectedRoleIds(rolesIds);
        // setFormData(prev => ({
        //   ...prev,
        //   rolesIds: rolesIds
        // }))
        // setFormData({
        //   ...formData,
        //   rolesIds: rolesIds
        // })
      }
    } catch (error) {
      console.error("Error loading roles funcionario:", error); // Log added for debugging
    }
  }

  const handleSelectedRoleIds = (roleIds: number[]) => {
    setSelectedRoleIds(roleIds);
    // setFormData(prev => ({
    //   ...prev,
    //   rolesIds: roleIds
    // }))
  }



//   const loadProfiles = async () => {
//     try {
//       const response = await profileService.getProfiles({ activo: true });
//       setProfiles(response.data);
//     } catch (error) {
//       console.error("Error loading profiles:", error);
//     }
//   };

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

  const handleInputChange = (name: string, rawValue: string) => {
    let value = rawValue;
    if (name === 'rut') {
      // value = formatRut(rawValue);
      value = rawValue
    }

    setFormData((prev: any) => ({ ...prev, [name]: value }));
    // setFormData(prev)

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

  // const handleProfileToggle = (profileId: number) => {
  //   setFormData(prev => ({
  //     ...prev,
  //     perfilIds: prev.perfilIds.includes(profileId)
  //       ? prev.perfilIds.filter(id => id !== profileId)
  //       : [...prev.perfilIds, profileId]
  //   }));
  // };

  const handleRoleToggle = (roleId: number) => {
    setSelectedRoleIds(prev => {
      if (prev.includes(roleId)) {
        return prev.filter(id => id !== roleId);
      } else {
        return [...prev, roleId];
      }
    });
  };

  useEffect(() => {
  console.log("Selected role ids (updated)", selectedRoleIds);
  setFormData((prev: any) => ({
    ...prev,
    rolesIds: selectedRoleIds
  }))
}, [selectedRoleIds]);

  useEffect(() => {
    const rolesIds = rolesFuncionario.map((role: any) => role.id);
    setSelectedRoleIds(rolesIds);

  }, [rolesFuncionario])

  // const handleFindEmail = async (key: string, value: string) => {
  //   if (!value.endsWith('@sag.gob.cl')) {
  //     setErrors(prev => ({ ...prev, email: 'El email debe ser institucional (@sag.gob.cl)' }));
  //     setIsFindedFuncionario(false);
  //     return;
  //   }

  //   if (!user) {
  //     try {
  //       setLoadingFindFuncionario(true);
  //       // const response = await getFuncionarioByEmail(value);
        
  //       // if (response?.data) {
  //       //   console.log("response", response)
  //       //   setFormData(prev => ({
  //       //     ...prev,
  //       //     fullName: response.data.persona?.nombres || '',
  //       //     firstSurname: response.data.persona?.apellido1 || '',
  //       //     secondSurname: response.data.persona?.apellido2 || '',
  //       //     personaId: response.data.personaId || 0,
  //       //     active: true,
  //       //   }));
  //         setIsFindedFuncionario(true);
          
  //         // Clear any previous email error
  //         setErrors(prev => ({ ...prev, email: '' }));
  //       // } else {
  //       //   setIsFindedFuncionario(false);
  //       //   setErrors(prev => ({ ...prev, email: 'No se encontró un funcionario con este correo' }));
  //       // }
  //     } catch (error) {
  //       console.error("Error al buscar funcionario:", error);
  //       setIsFindedFuncionario(false);
  //       setErrors(prev => ({ ...prev, email: 'Error al buscar el funcionario' }));
  //     } finally {
  //       setLoadingFindFuncionario(false);
  //     }
  //   }
  // }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Campos requeridos
    if (!formData.email) newErrors.email = 'Email requerido';
    if (!formData.fullName) newErrors.nombre = 'Nombre requerido';
    if (!formData.firstSurname) newErrors.primerApellido = 'Primer apellido requerido';
    if (!formData.secondSurname) newErrors.segundoApellido = 'Segundo apellido requerido';
    // if (formData.perfilIds.length === 0) newErrors.perfilIds = 'Debe seleccionar al menos un perfil';

    console.log(newErrors)
    // if (formData.rolesIds.length === 0) newErrors.rolesIds = 'Debe seleccionar al menos un rol';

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
    console.log("FormData enviado", formData)
    if (!validateForm()) {
      console.log(validateForm())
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
            id: user.localId
          }
        }

        console.log("FormData updated", formDataUpdated)
        result = await updateUser(user.localId, formDataUpdated);
      } else {
        // result = await createUser(formData);
      }

      onSubmit(result);
      onClose();
    } catch (error) {
      console.error("Error saving user:", error);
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
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">Información Personal</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-400 mb-1">
                    Email Institucional *
                  </label>
                  <div className="flex">
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      // onBlur={(e) => handleFindEmail('email', e.target.value)}
                      placeholder="usuario@sag.gob.cl"
                      className={errors.email ? 'border-red-500' : ''}
                      readOnly={true}
                    />
                    {/* {loadingFindFuncionario && (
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
                    )} */}
                  </div>
                  {/* {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>} */}

                </div>

                {/* <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    RUT *
                  </label>
                  <Input
                    value={formData.rut}
                    onChange={(e) => handleInputChange('rut', e.target.value)}
                    placeholder="12.345.678-9"
                    className={errors.rut ? 'border-red-500' : ''}
                  />
                  {errors.rut && <p className="text-red-500 text-sm mt-1">{errors.rut}</p>}
                </div> */}

                {/* <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ID Fiscalizador
                  </label>
                  <Input
                    value={formData.idFiscalizador}
                    onChange={(e) => handleInputChange('idFiscalizador', e.target.value)}
                    placeholder="Identificador alfanumérico"
                  />
                </div> */}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-400">
                    Nombre *
                  </label>
                  <Input
                    value={formData.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    placeholder="Nombre"
                    className={errors.nombre ? 'border-red-500' : ''}
                  />
                  {errors.nombre && <p className="text-red-500 text-sm mt-1">{errors.nombre}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-400">
                    Primer Apellido *
                  </label>
                  <Input
                    value={formData.firstSurname}
                    onChange={(e) => handleInputChange('firstSurname', e.target.value)}
                    placeholder="Primer apellido"
                    className={errors.primerApellido ? 'border-red-500' : ''}
                  />
                  {errors.primerApellido && <p className="text-red-500 text-sm mt-1">{errors.primerApellido}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-gray-400">
                    Segundo Apellido *
                  </label>
                  <Input
                    value={formData.secondSurname ?? ''}
                    onChange={(e) => handleInputChange('secondSurname', e.target.value)}
                    placeholder="Segundo apellido"
                    className={errors.segundoApellido ? 'border-red-500' : ''}
                  />
                  {errors.segundoApellido && <p className="text-red-500 text-sm mt-1">{errors.segundoApellido}</p>}
                </div>
              </div>
            </div>

            {/* Información Laboral */}
            {/* <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Información Laboral</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Región *
                  </label> */}
                  {/* <Select
                    value={formData.codigoRegion}
                    // onChange={(value) => handleRegionChange(value)}
                    onChange={(e) => handleInputChange('codigoRegion', e.target.value)}
                    className={errors.codigoRegion ? 'border-red-500' : ''}
                  > */}
                    {/* <option value="">Seleccione una región</option>
                    {regions.map(region => (
                      <option key={region.codigoRegion} value={region.codigoRegion}>
                        {region.nombreRegion} ({region.abreviaturaRegion})
                      </option>
                    ))}
                    </Select> */}
                  {/* {errors.codigoRegion && <p className="text-red-500 text-sm mt-1">{errors.codigoRegion}</p>} */}
                {/* </div> */}

                {/* <div>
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
                </div> */}

                {/* <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nro. Resolución
                  </label>
                  <Input
                    value={formData.numeroResolucion}
                    onChange={(e) => handleInputChange('numeroResolucion', e.target.value)}
                    placeholder="Número de resolución"
                  /> */}
                {/* </div> */}

                {/* <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Calidad Jurídica
                  </label>
                  <Select
                    value={formData.calidadJuridica}
                    onChange={(value) => handleInputChange('calidadJuridica', value)}
                    options={CALIDAD_JURIDICA_OPTIONS}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estamento
                  </label>
                  <Select
                    value={formData.estamento}
                    onChange={(value) => handleInputChange('estamento', value)}
                    options={ESTAMENTO_OPTIONS}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Otras Funciones
                  </label>
                  <Select
                    value={formData.otrosFunciones}
                    onChange={(value) => handleInputChange('otrosFunciones', value)}
                    options={OTRAS_FUNCIONES_OPTIONS}
                  />
                </div>
              </div> */}

              {/* <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Capacitaciones
                </label>
                <textarea
                  value={formData.capacitaciones}
                  onChange={(e) => handleInputChange('capacitaciones', e.target.value)}
                  placeholder="Describir capacitaciones recibidas"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div> */}
            {/* </div> */}

            {/* Perfiles */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">Roles * (Seleccionar al menos uno)</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 border border-gray-200 rounded-md p-3">
                {
                  loading ? (
                      <div className="flex items-center ml-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">Buscando roles...</span>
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