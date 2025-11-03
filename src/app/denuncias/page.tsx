import { DenunciasPageClient } from "@/modules/denuncias/components/client/DenunciasPageClient";

export default function DenunciasPage() {
    return (
        <main className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors duration-200">
            <DenunciasPageClient />
        </main>
    );
}
