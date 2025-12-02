"use server";

import { getEnvHeader } from "@/global/services/consulActions";
const API_BASE_URL = '';

interface UserProfile {
  id: number;
  email: string;
  full_name: string;
  active: boolean;
}

interface UserProfileResponse {
  success: boolean;
  data: UserProfile;
  message: string;
}

export async function getUserProfile(
  token: string,
): Promise<UserProfile | null> {
  try {
     const consul = await getEnvHeader('API_BASE_URL');
     console.log(consul?.envToObtain)
    const response = await fetch(`${consul?.envToObtain}/api/v1/auth/miusuario`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      console.error(
        "Error al obtener perfil del usuario:",
        response.statusText,
      );
      return null;
    }

    const result: UserProfileResponse = await response.json();

    if (result.success && result.data) {
      return result.data;
    }

    return null;
  } catch (error) {
    console.error("Error al obtener perfil del usuario:", error);
    return null;
  }
}
