import { UsuariosSAGPageClient } from "@/modules/usuarios-SAG/components/UsuariosSAGPageClient";

export default function UsuariosSAGPage() {
    return (
        <main className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors duration-200">
            <h1 className="text-2xl font-bold">Módulo de usuarios SAG</h1>
            <UsuariosSAGPageClient />
        </main>
    );
}
