// components/HomeScreenDisplay.tsx
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/global/components/ui/Card";
import { Button } from "@/global/components/ui/Button";
import { ExternalLink, Calendar } from "lucide-react";
import { HomeScreen } from "@/modules/admin/actions/home-screens";
import { useEnvHeader } from "@/global/hooks/useEnvHeader";

interface HomeScreenDisplayProps {
  screenData: HomeScreen | null;
}

export function HomeScreenDisplay({ screenData }: HomeScreenDisplayProps) {
  const [homeScreen, setHomeScreen] = useState<HomeScreen | null>(null);
  const [cargando, setCargando] = useState(true);
  const { data, loading, error, refetch } = useEnvHeader();

  useEffect(() => {
    // Simula una carga asíncrona (puedes quitarlo si no es necesario)
    const timer = setTimeout(() => {
      setHomeScreen(screenData);
      setCargando(false);
    }, 100);

    return () => clearTimeout(timer);
  }, [screenData]); // ✅ Agrega screenData como dependencia

  if (cargando) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!homeScreen) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">
            No hay pantalla de inicio configurada
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Imagen principal y descripción */}
      {(homeScreen.imagenPrincipal || homeScreen.descripcionPrincipal) && (
        <Card>
          <CardContent className="p-6">
            {homeScreen.imagenPrincipal && (
              <div className="mb-4">
                <img
                  src={homeScreen.imagenPrincipal}
                  alt="Imagen principal"
                  className="w-full h-64 object-cover rounded-lg"
                />
              </div>
            )}
            {homeScreen.descripcionPrincipal && (
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  {homeScreen.descripcionPrincipal}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Enlaces */}
        {homeScreen.enlaces && homeScreen.enlaces.length > 0 && (
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold text-green-700 dark:text-green-300 mb-4">
                Links de interés
              </h2>
              <div className="space-y-3">
                {homeScreen.enlaces.map((enlace, index) => (
                  <div key={index}>
                    <Button
                      variant="link"
                      asChild
                      className="p-0 h-auto text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      <a
                        href={enlace.enlace}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2"
                      >
                        {enlace.titulo}
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Noticias */}
        {homeScreen.noticias && homeScreen.noticias.length > 0 && (
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold text-green-700 dark:text-green-300 mb-4">
                Información Importante
              </h2>
              <div className="space-y-4">
                {homeScreen.noticias.map((noticia, index) => (
                  <div
                    key={index}
                    className="border-l-4 border-blue-500 pl-4 py-2"
                  >
                    <div className="flex items-start gap-3">
                      {noticia.imagen && (
                        <img
                          src={noticia.imagen}
                          alt={noticia.titulo}
                          className="w-16 h-16 object-cover rounded flex-shrink-0"
                        />
                      )}
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 dark:text-gray-100 mb-1">
                          {noticia.titulo}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {noticia.descripcion}
                        </p>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>
                            {new Date(noticia.fecha).toLocaleDateString(
                              "es-CL",
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
