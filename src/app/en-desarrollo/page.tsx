
"use client";

import { Construction } from "lucide-react";

export default function EnDesarrolloPage() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center space-y-4">
        <Construction className="w-16 h-16 mx-auto text-yellow-500" />
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Página en Desarrollo
        </h1>
        <p className="text-gray-600 dark:text-gray-400 max-w-md">
          Esta funcionalidad está actualmente en desarrollo y estará disponible próximamente.
        </p>
      </div>
    </div>
  );
}
