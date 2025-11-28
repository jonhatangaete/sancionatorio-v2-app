// context/UserContext.tsx
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { UserProfile } from "../interfaces/usuarios";
import { useUserInfo } from "../hooks/useUserInfo";

interface UserContextType {
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  recargarUsuario: () => Promise<void>;
  loading: boolean;
}

const UserContext = createContext<UserContextType | null>(null);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const { usuario, loading, recargarUsuario } = useUserInfo();
  const [user, setUser] = useState<UserProfile | null>(null);
  useEffect(() => {
    setUser(usuario);
  }, [usuario]);

  return (
    <UserContext.Provider value={{ user, setUser, recargarUsuario, loading }}>
      {children}
    </UserContext.Provider>
  );
};

export const getUserContext = () => {
  const context = useContext(UserContext);
  if (!context)
    throw new Error(
      "getUserContext debe usarse dentro de un proveedor de contexto de User, por favor verifique que el componente que lo usa esta dentro de un UserProvider",
    );
  return context;
};
