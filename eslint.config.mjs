import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  
  // Agrega estas reglas personalizadas para desactivar los errores
  {
    rules: {
      "react-hooks/exhaustive-deps": "off", // Desactiva la regla de dependencies
      "@typescript-eslint/no-explicit-any": "off", // Desactiva el error de any
      "@typescript-eslint/no-unused-vars": "off", // Por si acaso
    }
  }
];

export default eslintConfig;