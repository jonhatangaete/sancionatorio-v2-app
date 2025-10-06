// src/modules/hola-mundo/components/client/HolaMundoPageClient.tsx

'use client';

import React from 'react';

export function UsersPageClient() {
  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">Hola Mundo - Componente de Ejemplo</h2>
      <div className="border p-4 rounded-lg">
        <p className="text-gray-600">
          Este es un componente de ejemplo. Los componentes de roles ahora están en su propia carpeta.
        </p>
        <p className="text-sm text-gray-500 mt-2">
          Para gestionar roles, visita: <a href="/roles" className="text-blue-500 hover:underline">/roles</a>
        </p>
      </div>
    </div>
  );
}