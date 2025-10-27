const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://desa-sag-sancionatoriov2-api.apps.nofxqh48.eastus.aroapp.io";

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
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/miusuario`, {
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
