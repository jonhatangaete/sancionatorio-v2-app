// components/Navbar.tsx
'use client';

import { useTheme } from "@/global/context/ThemeContext";
import Link from "next/link";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="p-4 bg-white dark:bg-gray-800 text-black dark:text-white flex justify-between items-center">
      <h1 className="text-xl font-bold">Fiscalización</h1>
      <div className="flex space-x-8">
          <Link href="/" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium">
            Inicio
          </Link>
          <Link href="/hola-mundo" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium">
            Hola Mundo
          </Link>
          <Link href="/perfiles" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium">
            Perfiles
          </Link>
        </div>
      <button
        onClick={toggleTheme}
        className="px-4 py-2 rounded border hover:bg-gray-100 dark:hover:bg-gray-700"
      >
        {theme === 'light' ? '🌙 Modo Oscuro' : '☀️ Modo Claro'}
      </button>
    </nav>
  );
}