"use server"
import { getEnvHeader } from "@/global/services/consulActions";



export async function getFuncionarioIndex(filters: any): Promise<any> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
    const params = new URLSearchParams();
    if (filters.email) params.set('email', filters.email)
    if (filters.localId) params.set('localId', filters.localId)

    const response = await fetch(`${url}/api/v1/funcionarios/sag/index?${params.toString()}`, {
        method: "GET",
        headers: {
        "Content-Type": "application/json",
        },
    });
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    throw error;
  }
}

export async function getFuncionariosSAG(filters: any): Promise<any> {
    try {
        const params = new URLSearchParams();
        if (filters.page) params.set('page', filters.page.toString())
        if (filters.limit) params.set('limit', filters.limit.toString())
        if (filters.paginate) params.set('paginate', filters.paginate.toString())
        if (filters.nombre) params.set('nombre', filters.nombre)
        if (filters.apellido1) params.set('apellido1', filters.apellido1)
        if (filters.apellido2) params.set('apellido2', filters.apellido2)
        if (filters.email) params.set('email', filters.email)
        if (filters.codigo_region) params.set('codigo_region', filters.codigo_region)
        if (filters.activo) params.set('activo', filters.activo.toString())
        if (filters.rut) params.set('rut', filters.rut)
        if (filters.oficinaUUID) params.set('oficina', filters.oficinaUUID)
        const consul = await getEnvHeader("API_BASE_URL");
        const url = consul?.envToObtain ?? process.env.API_BASE_URL;
        console.log(process.env.API_BASE_URL)
        const response = await fetch(`${url}/api/v1/funcionarios/sag-api?${params.toString()}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data;
    } catch (error) {
        throw error;
    }
}

export async function getRolesFuncionarioDB(personaId: number): Promise<any> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
    //   return fetchApi<any>(url, `/api/v1/funcionarios/roles-funcionario?personaId=${personaId}`)

    const params = new URLSearchParams();
    if (personaId) params.set('personaId', personaId.toString())

    const response = await fetch(`${url}/api/v1/funcionarios/roles-funcionario?${params.toString()}`, {
        method: "GET",
        headers: {
        "Content-Type": "application/json",
        },
    });

    console.log("Response: ", response)

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    throw error;
  }
}

export async function getEstadoFuncionarioDB(personaId: number): Promise<any> {
  try {
    const consul = await getEnvHeader("API_BASE_URL");
    const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";

    const params = new URLSearchParams();
    if (personaId) params.set('personaId', personaId.toString())

    const response = await fetch(`${url}/api/v1/funcionarios/sag/estado?${params.toString()}`, {
        method: "GET",
        headers: {
        "Content-Type": "application/json",
        },
    });

    const data = await response.json();

    return data;
  } catch (error) {
    throw error;
  }
}
  
export async function getRoles() {
  const consul = await getEnvHeader("API_BASE_URL");
  const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";
  const response = await fetch(`${url}/api/v1/roles`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  return data;
}

export async function updateUser(
    id: number,
    data: Partial<any>,
  ): Promise<any> {
    const consul = await getEnvHeader('API_BASE_URL')
    const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? ""
    console.log("Updating user with ID:", id);
    const response = await fetch(`${url}/api/v1/funcionario/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    
    return response.json();
  }

export async function createUser(data: any): Promise<any> {
    const consul = await getEnvHeader("API_BASE_URL");
    const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? "";

    console.log("URL: ", url)
    console.log("Data: ", data)
    const payload = {
        email: data
    }

    const response = await fetch(`${url}/api/v1/funcionarios/sag/create`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    console.log("Response: ", response)
    
    return response.json();
}

export async function getRegions(): Promise<any> {
    try {
      const consul = await getEnvHeader("NEXT_PUBLIC_API_BASE_REGIONES_URL");
      const url = consul?.envToObtain ?? process.env.NEXT_PUBLIC_API_BASE_REGIONES_URL ?? ""

      const response = await fetch(
        `${url}/api/v2/regiones`,
      );

      if (!response.ok) {
        throw new Error(`Error al obtener regiones: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching regions:", error);
      throw new Error("No se pudieron cargar las regiones");
    }
  }

export async function toggleUserActive(id: number): Promise<{ message: string; user: any }> {
try {
    const consul = await getEnvHeader('API_BASE_URL');
    const url = consul?.envToObtain ?? process.env.API_BASE_URL ?? ''
    const response = await fetch(`${url}/api/v1/funcionarios/sag/toggle-status/${id}`,
    {
        method: "PUT",
        headers: {
        "Content-Type": "application/json",
        },
    },
    );
    return response.json();
} catch (error: any) {
    console.error("Error toggling user active status:", error);
    // Re-throw with a more specific error message
    if (error.message.includes("fetch")) {
    throw new Error(
        "No se pudo conectar con el servidor. Verifica que la API esté funcionando.",
    );
    }
    throw error;
}
}