
export interface UserSAG {
  id: number
  email: string
  fullName: string
  firstSurname: string
  secondSurname: string | null
  active: boolean
  createdAt: string
  updatedAt: string
  deletedAt?: string
  perfiles?: Profile[]
  roles?: Role[]
  personaId?: number,
  oficinaUUID: string,
  codigoRegion: string
}

export interface Role {
  id: number
  nombre: string
}

export interface UserSAGByEmailResponse {
  success: boolean
  data: UserSAGByEmail
}

export interface UserSAGByEmail {
  personaId: number
  activo: boolean
  nombre: string
  primerApellido: string
  segundoApellido: string | null
  email: string
  rolesFuncionario?: UserSAGByEmailRoles[]
}

export interface UserSAGByEmailRoles {
  codigo: string
  rol: string
  oficinaUUID: string
  oficina: string
}

export interface User {
  id: number
  email: string
  rut: string
  idFiscalizador?: string
  nombre: string
  primerApellido: string
  segundoApellido: string
  nombreCompleto?: string
  codigoRegion: string
  nombreRegion: string
  oficinaUUID?: string
  numeroResolucion?: string
  calidadJuridica?: string
  estamento?: string
  capacitaciones?: string
  otrosFunciones?: string
  active: boolean
  createdAt: string
  updatedAt: string
  deletedAt?: string
  perfiles?: Profile[]
}

export interface Profile {
  id: number
  nombre: string
  codigo: string
  descripcion?: string
  alcance: string
  activo: boolean
}

export interface Region {
  codigoRegion: string
  nombreRegion: string
  abreviaturaRegion: string
  latitud: number
  longitud: number
}

export interface RegionsResponse {
  meta: {
    total: number
    perPage: number
    currentPage: number
    lastPage: number
    firstPage: number
    firstPageUrl: string
    lastPageUrl: string
    nextPageUrl?: string
    previousPageUrl?: string
  }
  data: Region[]
}

export interface UsersResponse {
  meta: {
    total: number
    perPage: number
    currentPage: number
    lastPage: number
    firstPage: number
    firstPageUrl: string
    lastPageUrl: string
    nextPageUrl?: string
    previousPageUrl?: string
  }
  data: User[] | UserSAG[]
}

export interface CreateUserRequest {
  email: string
  rut: string
  idFiscalizador?: string
  nombre: string
  primerApellido: string
  segundoApellido: string
  codigoRegion: string
  nombreRegion: string
  oficinaSectorial?: string
  numeroResolucion?: string
  calidadJuridica?: string
  estamento?: string
  capacitaciones?: string
  otrosFunciones?: string
  perfilIds: number[]
  active?: boolean
}

export interface CreateUserSAGRequest {
  email: string
  fullName: string
  firstSurname: string
  secondSurname: string | null
  oficinaUUID: string
  codigoRegion: string
  rolesIds: number[]
  active?: boolean
}

export interface QueryParams {
  email?: string
  nombre?: string
  apellido?: string
  rut?: string
  region?: string
  perfilId?: number
  details?: boolean
  active?: boolean
  deleted?: boolean
  sort?: string
  page?: number
  limit?: number
  rolId?: number
  oficinaUUID?: string
}

export interface BulkUpdateRequest {
  userIds: number[]
  action: 'activate' | 'deactivate' | 'updateRegion' | 'updateResolution'
  data?: {
    codigoRegion?: string
    nombreRegion?: string
    oficinaSectorial?: string
    numeroResolucion?: string
  }
}

// Opciones para selectores
export const CALIDAD_JURIDICA_OPTIONS = [
  { value: 'planta', label: 'Planta' },
  { value: 'contrata', label: 'Contrata' },
  { value: 'honorarios', label: 'Honorarios' },
  { value: 'externo', label: 'Externo' },
]

export const ESTAMENTO_OPTIONS = [
  { value: 'profesional', label: 'Profesional' },
  { value: 'tecnico', label: 'Técnico' },
  { value: 'administrativo', label: 'Administrativo' },
  { value: 'auxiliar', label: 'Auxiliar' },
]

export const OTRAS_FUNCIONES_OPTIONS = [
  { value: 'vigilancia', label: 'Vigilancia' },
  { value: 'certificacion', label: 'Certificación' },
  { value: 'fiscalizacion', label: 'Fiscalización' },
  { value: 'vigilancia,certificacion', label: 'Vigilancia y Certificación' },
  { value: 'vigilancia,fiscalizacion', label: 'Vigilancia y Fiscalización' },
  { value: 'certificacion,fiscalizacion', label: 'Certificación y Fiscalización' },
  { value: 'vigilancia,certificacion,fiscalizacion', label: 'Todas las funciones' },
]
