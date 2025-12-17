export interface UserProfile {
  id: number;
  email: string;
  full_name: string;
  active: boolean;
  roles?: Role[];
  tipoUsuario?: TipoUsuario | null;
}

export interface Role {
  id: number;
  nombre: string;
}

export interface TipoUsuario {
  id: number;
  tipo: string;
}
