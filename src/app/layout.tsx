"use client";

import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/global/context/ThemeContext";
import { Layout } from "@/global/components/ui/Layout";
import { ToastProvider } from "@/global/components/ui/Toast";
import { initializeConsulOnce } from "@/global/lib/consulInit";
import { ConfigProvider } from "@/global/context/ConfigContext";
export const dynamic = "force-dynamic";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const variables = await initializeConsulOnce().catch((error) => {
  console.error("❌ Error inicializando Consul en layout:", error);
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Rutas que no necesitan el Layout completo (sidebar, navbar, etc.)
  const authRoutes = [
    "/auth/login",
    "/auth/login-email",
    "/auth/success",
    "/auth/error",
  ];
  const isAuthRoute = authRoutes.includes(pathname);

  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ConfigProvider apiBaseUrl={variables}>
          <ThemeProvider>
            <ToastProvider>
              <Layout>{children}</Layout>
            </ToastProvider>
          </ThemeProvider>
        </ConfigProvider>
      </body>
    </html>
  );
}
