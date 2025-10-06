// src/app/hola-mundo/page.tsx

import { UsersPageClient } from "@/modules/hola-mundo/components/client/HolaMundoPageClient";

export default function UsersPage() {
    return (
        <main className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors duration-200">
            <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">Hola Mundo edit</h1>
            <UsersPageClient />
        </main>
    );
}
