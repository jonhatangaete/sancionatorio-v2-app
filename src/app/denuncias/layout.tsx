"use client";

import { ProcesoInfraccionalProvider } from "@/global/context/ProcesoInfraccionalContext";
import { ReactNode } from "react";

export default function DenunciasLayout({ children }: { children: ReactNode }) {
  return (
    <ProcesoInfraccionalProvider>
      {children}
    </ProcesoInfraccionalProvider>
  );
}
