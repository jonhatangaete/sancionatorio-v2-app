import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Define los colores directamente (sin anidar en light/dark)
        primary: '#0F69C4',     // Azul primario del sistema
        primaryDark: '#0F69C4', // Azul primario del sistema
        background: '#ffffff',  // Fondo claro
        backgroundDark: '#1a202c', // Fondo oscuro
        text: '#1f2937',       // Texto claro
        textDark: '#f7fafc',   // Texto oscuro
      },
    },
  },
  plugins: [],
};

export default config;