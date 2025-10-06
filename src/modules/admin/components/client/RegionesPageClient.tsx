"use client";

import React, { useState, useEffect } from "react";
import { Region, Provincia, Comuna, RegionesFilters, getRegiones } from "../../actions/regiones";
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
import { Input } from "@/global/components/ui/Input";
import { Select } from "@/global/components/ui/Select";
import {
  RefreshCw,
  Search,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Eye,
  Building,
} from "lucide-react";

export function RegionesPageClient() {
  const [regiones, setRegiones] = useState<Region[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<Region | null>(null);
  const [showProvincias, setShowProvincias] = useState(false);
  const [showComunas, setShowComunas] = useState(false);

  // Estados para paginación y filtros
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRegiones, setTotalRegiones] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<RegionesFilters>({
    regionName: "",
  });

  // Estados para filtros locales
  const [provinciaFilter, setProvinciaFilter] = useState({
    codigo: "",
    nombre: "",
  });
  const [comunaFilter, setComunaFilter] = useState({
    codigo: "",
    nombre: "",
  });

  // Cargar regiones al montar el componente y cuando cambien los filtros
  useEffect(() => {
    loadRegiones();
  }, [currentPage, pageSize]);

  // Separar el efecto para el filtro de nombre con debounce
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (filters.regionName !== undefined) {
        loadRegiones();
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [filters.regionName]);

  const loadRegiones = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getRegiones({
        page: currentPage,
        limit: pageSize,
        regionName: filters.regionName || undefined,
        includeProvincias: true,
        includeProvinciasWithComunas: true,
      });

      setRegiones(response.data);
      setTotalPages(response.meta.lastPage);
      setTotalRegiones(response.meta.total);
    } catch (err: any) {
      const errorMessage =
        err?.message || "Error desconocido al cargar las regiones";
      setError(`Error al cargar las regiones: ${errorMessage}`);
      console.error("Error loading regiones:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: keyof RegionesFilters, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1); // Reset to first page when filtering
  };

  const handleRefresh = () => {
    loadRegiones();
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleBackToRegiones = () => {
    setSelectedRegion(null);
    setShowProvincias(false);
    setShowComunas(false);
  };

  const handleVerProvincias = (region: Region) => {
    console.log("Mostrando provincias de región:", region.nombreRegion, region.provincias);
    setSelectedRegion(region);
    setShowProvincias(true);
    setShowComunas(false);
    // Limpiar filtros al cambiar de vista
    setProvinciaFilter({ codigo: "", nombre: "" });
  };

  const handleVerComunas = (region: Region) => {
    // Extraer todas las comunas de todas las provincias
    const todasLasComunas: Comuna[] = [];
    if (region.provincias) {
      region.provincias.forEach(provincia => {
        if (provincia.comunas) {
          todasLasComunas.push(...provincia.comunas);
        }
      });
    }

    // Crear una copia de la región con todas las comunas extraídas
    const regionConComunas = {
      ...region,
      comunas: todasLasComunas
    };

    console.log("Mostrando comunas de región:", region.nombreRegion, todasLasComunas);
    setSelectedRegion(regionConComunas);
    setShowComunas(true);
    setShowProvincias(false);
    // Limpiar filtros al cambiar de vista
    setComunaFilter({ codigo: "", nombre: "" });
  };

  // Función para filtrar provincias localmente
  const getFilteredProvincias = () => {
    if (!selectedRegion?.provincias) return [];
    
    return selectedRegion.provincias.filter((provincia) => {
      const matchesCodigo = provincia.codigoProvincia
        .toLowerCase()
        .includes(provinciaFilter.codigo.toLowerCase());
      const matchesNombre = provincia.nombreProvincia
        .toLowerCase()
        .includes(provinciaFilter.nombre.toLowerCase());
      
      return matchesCodigo && matchesNombre;
    });
  };

  // Función para filtrar comunas localmente
  const getFilteredComunas = () => {
    if (!selectedRegion?.comunas) return [];
    
    return selectedRegion.comunas.filter((comuna) => {
      const matchesCodigo = comuna.codigoComuna
        .toLowerCase()
        .includes(comunaFilter.codigo.toLowerCase());
      const matchesNombre = comuna.nombreComuna
        .toLowerCase()
        .includes(comunaFilter.nombre.toLowerCase());
      
      return matchesCodigo && matchesNombre;
    });
  };

  if (loading && regiones.length === 0) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">Cargando regiones...</span>
      </div>
    );
  }

  // Render de vista de provincias
  if (showProvincias && selectedRegion) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Button variant="outline" onClick={handleBackToRegiones}>
              <ChevronLeft className="h-4 w-4 mr-2" />
              Volver a Regiones
            </Button>
            <h1 className="text-2xl font-bold flex items-center gap-2 mt-4">
              <Building className="h-6 w-6" />
              Provincias de {selectedRegion.nombreRegion}
            </h1>
            <p className="text-muted-foreground">
              Provincias de la región {selectedRegion.nombreRegion} ({selectedRegion.codigoRegion})
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Filtros para provincias */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div>
            <label className="block text-sm font-medium mb-2">
              Filtrar por código
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Código de provincia..."
                value={provinciaFilter.codigo}
                onChange={(e) => setProvinciaFilter(prev => ({ ...prev, codigo: e.target.value }))}
                className="pl-10"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              Filtrar por nombre
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Nombre de provincia..."
                value={provinciaFilter.nombre}
                onChange={(e) => setProvinciaFilter(prev => ({ ...prev, nombre: e.target.value }))}
                className="pl-10"
              />
            </div>
          </div>
        </div>

        {/* Tabla de provincias */}
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Coordenadas</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(() => {
                const filteredProvincias = getFilteredProvincias();
                if (filteredProvincias.length === 0) {
                  return (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8">
                        {loading ? "Cargando..." : 
                         (provinciaFilter.codigo || provinciaFilter.nombre) ? 
                         "No se encontraron provincias que coincidan con los filtros" : 
                         "No se encontraron provincias"}
                      </TableCell>
                    </TableRow>
                  );
                }
                return filteredProvincias.map((provincia, index) => (
                  <TableRow key={`${provincia.codigoProvincia}-${index}`}>
                    <TableCell className="font-mono text-sm">
                      {provincia.codigoProvincia}
                    </TableCell>
                    <TableCell className="font-medium">
                      {provincia.nombreProvincia}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {provincia.latitud.toFixed(4)}, {provincia.longitud.toFixed(4)}
                    </TableCell>
                  </TableRow>
                ));
              })()}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

  // Render de vista de comunas
  if (showComunas && selectedRegion) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Button variant="outline" onClick={handleBackToRegiones}>
              <ChevronLeft className="h-4 w-4 mr-2" />
              Volver a Regiones
            </Button>
            <h1 className="text-2xl font-bold flex items-center gap-2 mt-4">
              <Eye className="h-6 w-6" />
              Comunas de {selectedRegion.nombreRegion}
            </h1>
            <p className="text-muted-foreground">
              Comunas de la región {selectedRegion.nombreRegion} ({selectedRegion.codigoRegion})
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Filtros para comunas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div>
            <label className="block text-sm font-medium mb-2">
              Filtrar por código
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Código de comuna..."
                value={comunaFilter.codigo}
                onChange={(e) => setComunaFilter(prev => ({ ...prev, codigo: e.target.value }))}
                className="pl-10"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              Filtrar por nombre
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Nombre de comuna..."
                value={comunaFilter.nombre}
                onChange={(e) => setComunaFilter(prev => ({ ...prev, nombre: e.target.value }))}
                className="pl-10"
              />
            </div>
          </div>
        </div>

        {/* Tabla de comunas */}
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Coordenadas</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(() => {
                const filteredComunas = getFilteredComunas();
                if (filteredComunas.length === 0) {
                  return (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8">
                        {loading ? "Cargando..." : 
                         (comunaFilter.codigo || comunaFilter.nombre) ? 
                         "No se encontraron comunas que coincidan con los filtros" : 
                         "No se encontraron comunas"}
                      </TableCell>
                    </TableRow>
                  );
                }
                return filteredComunas.map((comuna, index) => (
                  <TableRow key={`${comuna.codigoComuna}-${index}`}>
                    <TableCell className="font-mono text-sm">
                      {comuna.codigoComuna}
                    </TableCell>
                    <TableCell className="font-medium">
                      {comuna.nombreComuna}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {comuna.latitud.toFixed(4)}, {comuna.longitud.toFixed(4)}
                    </TableCell>
                  </TableRow>
                ));
              })()}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

  // Render de vista principal de regiones
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MapPin className="h-6 w-6" />
            Gestión de Regiones
          </h1>
          <p className="text-muted-foreground">
            Administra las regiones del país
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualizar
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Filtros */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div>
          <label className="block text-sm font-medium mb-2">
            Buscar por nombre
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Nombre de la región..."
              value={filters.regionName || ""}
              onChange={(e) => handleFilterChange("regionName", e.target.value)}
              className="pl-10"
            />
          </div>
        </div>



        <div>
          <label className="block text-sm font-medium mb-2">
            Elementos por página
          </label>
          <Select
            value={pageSize.toString()}
            onChange={(e) => {
              const value = e.target ? e.target.value : e;
              setPageSize(Number(value));
              setCurrentPage(1);
            }}
          >
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="30">30</option>
            <option value="50">50</option>
          </Select>
        </div>

        <div className="flex items-end">
          <div className="text-sm text-muted-foreground">
            Total: {totalRegiones} regiones
          </div>
        </div>
      </div>

      {/* Tabla de regiones */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Abreviatura</TableHead>
              <TableHead>Coordenadas</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {regiones.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  {loading ? "Cargando..." : "No se encontraron regiones"}
                </TableCell>
              </TableRow>
            ) : (
              regiones.map((region, index) => (
                <TableRow key={`${region.codigoRegion}-${index}`}>
                  <TableCell className="font-mono text-sm">
                    {region.codigoRegion}
                  </TableCell>
                  <TableCell className="font-medium">
                    {region.nombreRegion}
                  </TableCell>
                  <TableCell className="font-semibold">
                    {region.abreviaturaRegion}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {region.latitud.toFixed(4)}, {region.longitud.toFixed(4)}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleVerProvincias(region)}
                        title="Ver provincias"
                      >
                        <Building className="h-4 w-4 mr-1" />
                        Provincias
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleVerComunas(region)}
                        title="Ver comunas"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Comunas
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Mostrando {(currentPage - 1) * pageSize + 1} a{" "}
            {Math.min(currentPage * pageSize, totalRegiones)} de {totalRegiones}{" "}
            regiones
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Button>
            <span className="text-sm">
              Página {currentPage} de {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Siguiente
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}