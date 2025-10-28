"use client";

import React, { useState, useEffect } from "react";
import { Oficina, OficinasFilters, getOficinas } from "../../actions/oficinas";
import { Region, RegionesFilters, getRegiones } from "../../actions/regiones";
import { Button } from "@/global/components/ui/Button";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/global/components/ui/Table";
import { Alert, AlertDescription } from "@/global/components/ui/Alert";
import { Select } from "@/global/components/ui/Select";
import {
  RefreshCw,
  Building2,
  MapPin,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export function OficinasPageClient() {
  const [oficinas, setOficinas] = useState<Oficina[]>([]);
  const [regiones, setRegiones] = useState<Region[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingRegiones, setLoadingRegiones] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOficina, setSelectedOficina] = useState<Oficina | null>(null);
  const [showZonas, setShowZonas] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOficinas, setTotalOficinas] = useState(0);

  const [filters, setFilters] = useState<OficinasFilters>({
    codigoRegion: undefined,
    slug: undefined,
    page: 1,
    limit: 10,
  });
  const [oficinasParaFiltro, setOficinasParaFiltro] = useState<Oficina[]>([]);

  useEffect(() => {
    loadRegiones();
  }, []);

  useEffect(() => {
    loadOficinas();
  }, [filters, currentPage]);

  useEffect(() => {
    if (filters.codigoRegion) {
      loadOficinasParaFiltro(filters.codigoRegion);
    } else {
      setOficinasParaFiltro([]);
      // Limpiar el filtro de oficina si se limpia la región
      if (filters.slug) {
        setFilters(prev => ({ ...prev, slug: undefined }));
      }
    }
  }, [filters.codigoRegion]);

  const loadRegiones = async () => {
    try {
      setLoadingRegiones(true);
      const response = await getRegiones({
        limit: 50,
      });
      setRegiones(response.data);
    } catch (err: any) {
      console.error("Error al cargar regiones:", err);
    } finally {
      setLoadingRegiones(false);
    }
  };

  const loadOficinasParaFiltro = async (codigoRegion: string) => {
    try {
      const response = await getOficinas({
        codigoRegion: parseInt(codigoRegion, 10),
        limit: 100, // Cargar todas las oficinas de la región
      });
      
      if (response.success && response.data) {
        setOficinasParaFiltro(response.data.data);
      }
    } catch (err: any) {
      console.error("Error al cargar oficinas para filtro:", err);
      setOficinasParaFiltro([]);
    }
  };

  const loadOficinas = async () => {
    try {
      setLoading(true);
      setError(null);

      // Convertir codigoRegion a número para el backend
      const apiFilters = {
        ...filters,
        codigoRegion: filters.codigoRegion ? parseInt(filters.codigoRegion as any, 10) : undefined,
        page: currentPage,
        limit: pageSize,
      };

      const response = await getOficinas(apiFilters);

      if (response.success && response.data) {
        setOficinas(response.data.data);
        setTotalPages(response.data.meta.lastPage);
        setTotalOficinas(response.data.meta.total);
      } else {
        setOficinas([]);
        setTotalOficinas(0);
      }
    } catch (err: any) {
      const errorMessage =
        err?.message || "Error desconocido al cargar las oficinas";
      setError(`Error al cargar las oficinas: ${errorMessage}`);
      setOficinas([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: keyof OficinasFilters, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value === "" ? undefined : value,
    }));
    setCurrentPage(1); // Reiniciar a la primera página cuando cambian los filtros
  };

  const handleResetFilters = () => {
    setFilters({
      codigoRegion: undefined,
      slug: undefined,
    });
    setOficinasParaFiltro([]);
  };

  const handleVerZonas = (oficina: Oficina) => {
    setSelectedOficina(oficina);
    setShowZonas(true);
  };

  const handleBackToOficinas = () => {
    setSelectedOficina(null);
    setShowZonas(false);
  };

  if (showZonas && selectedOficina) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Button variant="outline" onClick={handleBackToOficinas}>
              <MapPin className="h-4 w-4 mr-2" />
              Volver a Oficinas
            </Button>
            <h1 className="text-2xl font-bold flex items-center gap-2 mt-4">
              <Building2 className="h-6 w-6" />
              Zonas de Cobertura - {selectedOficina.nombre}
            </h1>
            <p className="text-muted-foreground">
              {selectedOficina.descripcion || "Sin descripción"}
            </p>
            {selectedOficina.tipoOficina && (
              <p className="text-sm text-muted-foreground mt-1">
                Tipo: {selectedOficina.tipoOficina.tipo}
              </p>
            )}
          </div>
        </div>

        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Región</TableHead>
                <TableHead>Comuna</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!selectedOficina.zonasCobertura ||
              selectedOficina.zonasCobertura.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-8">
                    No se encontraron zonas de cobertura
                  </TableCell>
                </TableRow>
              ) : (
                selectedOficina.zonasCobertura.map((zona, index) => (
                  <TableRow key={`${zona.codigoComuna}-${index}`}>
                    <TableCell>
                      {zona.region.nombreRegion} (
                      {zona.region.abreviaturaRegion})
                    </TableCell>
                    <TableCell className="font-medium">
                      {zona.comuna.nombreComuna}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          zona.activo
                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                            : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                        }`}
                      >
                        {zona.activo ? "Activa" : "Inactiva"}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Building2 className="h-6 w-6" />
            Gestión de Oficinas Sectoriales y Direcciones Regionales
          </h1>
          <p className="text-muted-foreground">
            Administra las oficinas sectoriales y direcciones regionales del
            sistema
          </p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div>
          <label className="block text-sm font-medium mb-2">
            Filtrar por región
          </label>
          <Select
            value={filters.codigoRegion || ""}
            onChange={(e) => handleFilterChange("codigoRegion", e.target.value)}
            disabled={loadingRegiones}
          >
            <option value="">Todas las regiones</option>
            {regiones.map((region) => (
              <option key={region.codigoRegion} value={region.codigoRegion}>
                {region.nombreRegion} ({region.abreviaturaRegion})
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Filtrar por oficina
          </label>
          <Select
            value={filters.slug || ""}
            onChange={(e) => handleFilterChange("slug", e.target.value)}
            disabled={!filters.codigoRegion || oficinasParaFiltro.length === 0}
          >
            <option value="">Todas las oficinas</option>
            {oficinasParaFiltro.map((oficina) => (
              <option key={oficina.uuid} value={oficina.slug}>
                {oficina.nombre}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex items-end gap-2">
          <Button
            variant="outline"
            onClick={handleResetFilters}
            disabled={loading}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Limpiar filtros
          </Button>
          <Button onClick={loadOficinas} disabled={loading}>
            <RefreshCw
              className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
            />
            Actualizar
          </Button>
        </div>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Región</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Zonas Cobertura</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && oficinas.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-2">Cargando oficinas...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : oficinas.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  No se encontraron oficinas
                </TableCell>
              </TableRow>
            ) : (
              oficinas.map((oficina, index) => (
                <TableRow key={`${oficina.uuid}-${index}`}>
                  <TableCell className="font-medium">
                    {oficina.nombre}
                  </TableCell>
                  <TableCell className="text-sm">
                    {oficina.tipoOficina?.tipo || "N/A"}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {oficina?.zonasCobertura && oficina.zonasCobertura.length > 0
                      ? Array.from(
                          new Set(
                            oficina.zonasCobertura.map(
                              (zona) => zona.region.nombreRegion
                            )
                          )
                        ).join(", ")
                      : "Sin regiones"}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        oficina.activo
                          ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                          : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                      }`}
                    >
                      {oficina.activo ? "Activa" : "Inactiva"}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    {oficina.zonasCobertura?.length || 0}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleVerZonas(oficina)}
                      title="Ver zonas de cobertura"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Ver Comunas
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-muted-foreground text-center sm:text-left">
            Mostrando {(currentPage - 1) * pageSize + 1} a{" "}
            {Math.min(currentPage * pageSize, totalOficinas)} de {totalOficinas}{" "}
            oficinas
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-2 sm:px-3"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline ml-1">Anterior</span>
            </Button>
            <span className="text-xs sm:text-sm whitespace-nowrap px-2">
              Página {currentPage} de {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-2 sm:px-3"
            >
              <span className="hidden sm:inline mr-1">Siguiente</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
