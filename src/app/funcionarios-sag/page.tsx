import { FuncionariosSAGPageClient } from "@/modules/funcionarios-sag/components/FuncionariosSAGPageClient";

export default function FuncionariosSAGPage() {
    return (
        <main className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors duration-200">
            <h1 className="text-2xl font-bold">Módulo de usuarios SAG</h1>
            <FuncionariosSAGPageClient />
        </main>
    );
}
