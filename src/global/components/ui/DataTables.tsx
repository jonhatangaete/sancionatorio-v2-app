"use client";

import { useState, useEffect } from "react";
import { Input } from "./Input";
import { Button } from "./Button";
import { Select } from "./Select";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from ".";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Search,
  ChevronUp,
  ChevronDown,
  MoreHorizontal,
  Settings2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/global/components/ui/DropdownMenu";
import { cn } from "@/global/utils/cn";
import { useWindowSize } from "@/global/hooks/useWindowSize"; // Necesitarás crear este hook

export type SortDirection = "asc" | "desc";
export type BreakPoint = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export interface Column<T> {
  key: string;
  header: string;
  cell?: (item: T) => React.ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  // Nuevas propiedades para responsividad
  hideOn?: BreakPoint[]; // En qué breakpoints se debe ocultar
  priority?: number; // Prioridad de la columna (las de menor prioridad se ocultan primero)
  alwaysShow?: boolean; // Columnas que nunca se deben ocultar
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  pageSize?: number;
  pageSizeOptions?: number[];
  searchable?: boolean;
  onSearch?: (query: string) => void;
  onSort?: (key: string, direction: SortDirection) => void;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  loading?: boolean;
  totalItems?: number;
  currentPage?: number;
}

// Función para determinar qué columnas mostrar según el ancho de la pantalla
const getVisibleColumns = <T,>(
  columns: Column<T>[],
  width: number,
): Column<T>[] => {
  const breakpoints = {
    xs: 0,
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    "2xl": 1536,
  };

  // Primero filtramos las columnas basadas en hideOn
  let visibleColumns = columns.filter((column) => {
    if (column.alwaysShow) return true;
    if (!column.hideOn) return true;

    return !column.hideOn.some((breakpoint) => {
      const breakpointWidth = breakpoints[breakpoint];
      return (
        width >= breakpoints[breakpoint] &&
        width < breakpoints[getNextBreakpoint(breakpoint)]
      );
    });
  });

  // Si estamos en xs o sm, aplicamos filtro adicional por prioridad
  if (width < breakpoints.md) {
    // Mantenemos las columnas alwaysShow y ordenamos el resto por prioridad
    const alwaysShowColumns = visibleColumns.filter((col) => col.alwaysShow);
    const priorityColumns = visibleColumns
      .filter((col) => !col.alwaysShow)
      .sort((a, b) => (a.priority || 999) - (b.priority || 999));

    // Calculamos cuántas columnas adicionales podemos mostrar basado en el ancho
    const maxAdditionalColumns = Math.max(
      1,
      Math.floor((width - breakpoints.xs) / 150),
    );

    // Combinamos las columnas alwaysShow con las prioritarias
    visibleColumns = [
      ...alwaysShowColumns,
      ...priorityColumns.slice(0, maxAdditionalColumns),
    ];
  }

  // Mantenemos el orden original de las columnas
  return columns.filter((col) =>
    visibleColumns.some((visCol) => visCol.key === col.key),
  );
};

// Función auxiliar para obtener el siguiente breakpoint
const getNextBreakpoint = (breakpoint: BreakPoint): BreakPoint => {
  const breakpoints: BreakPoint[] = ["xs", "sm", "md", "lg", "xl", "2xl"];
  const index = breakpoints.indexOf(breakpoint);
  return index < breakpoints.length - 1 ? breakpoints[index + 1] : "2xl";
};

export function DataTable<T>({
  columns,
  data = [],
  pageSize: initialPageSize = 10,
  pageSizeOptions = [5, 10, 20, 50],
  searchable = true,
  onSearch,
  onSort,
  onPageChange,
  onPageSizeChange,
  loading = false,
  totalItems,
  currentPage: controlledCurrentPage,
}: DataTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState("");
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: SortDirection;
  } | null>(null);

  const totalPages = totalItems
    ? Math.ceil(totalItems / pageSize)
    : Math.ceil((Array.isArray(data) ? data.length : 0) / pageSize);
  const isControlled = controlledCurrentPage !== undefined;

  const { width } = useWindowSize();
  const visibleColumns = getVisibleColumns(columns, width);

  useEffect(() => {
    if (controlledCurrentPage !== undefined) {
      setCurrentPage(controlledCurrentPage);
    }
  }, [controlledCurrentPage]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (onSearch) {
      onSearch(query);
    }
  };

  const handleSort = (key: string) => {
    const column = columns.find((col) => col.key === key);
    if (!column?.sortable) return;

    const direction =
      sortConfig?.key === key && sortConfig.direction === "asc"
        ? "desc"
        : "asc";
    setSortConfig({ key, direction });
    if (onSort) {
      onSort(key, direction);
    }
  };

  const handlePageChange = (page: number) => {
    if (!isControlled) {
      setCurrentPage(page);
    }
    if (onPageChange) {
      onPageChange(page);
    }
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
    if (onPageSizeChange) {
      onPageSizeChange(size);
    }
  };

  const renderPagination = () => (
    <div className="flex items-center justify-between px-2">
      <div className="flex items-center space-x-6">
        <div className="flex items-center space-x-2">
          <p className="text-sm font-medium">Filas por página</p>
          <Select
            value={pageSize.toString()}
            onChange={(e) => handlePageSizeChange(Number(e.target.value))}
            options={pageSizeOptions.map((size) => ({
              value: size.toString(),
              label: size.toString(),
            }))}
          />
        </div>
        <div className="text-sm text-muted-foreground">
          {`${(currentPage - 1) * pageSize + 1}-${Math.min(currentPage * pageSize, totalItems || (Array.isArray(data) ? data.length : 0))} de ${totalItems || (Array.isArray(data) ? data.length : 0)}`}
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <Button
          variant="outline"
          size="icon"
          onClick={() => handlePageChange(1)}
          disabled={currentPage === 1}
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={() => handlePageChange(totalPages)}
          disabled={currentPage === totalPages}
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );

  const renderDesktopRow = (item: T, index: number) => (
    <TableRow key={index}>
      {visibleColumns.map((column) => (
        <TableCell key={column.key}>
          {column.cell ? column.cell(item) : (item as any)[column.key]}
        </TableCell>
      ))}
    </TableRow>
  );

  const renderMobileRow = (item: T, index: number) => (
    <TableRow key={index} className="block border-b">
      <TableCell className="block p-4">
        <div className="space-y-2">
          {visibleColumns.map((column) => (
            <div key={column.key} className="flex justify-between items-center">
              <span className="font-medium text-sm text-muted-foreground">
                {column.header}:
              </span>
              <span className="text-right">
                {column.cell ? column.cell(item) : (item as any)[column.key]}
              </span>
            </div>
          ))}
        </div>
      </TableCell>
    </TableRow>
  );

  const renderContent = () => {
    if (loading) {
      return (
        <TableRow>
          <TableCell
            colSpan={width < 768 ? 1 : visibleColumns.length}
            className="h-24 text-center"
          >
            Cargando...
          </TableCell>
        </TableRow>
      );
    }

    if (!Array.isArray(data) || data.length === 0) {
      return (
        <TableRow>
          <TableCell
            colSpan={width < 768 ? 1 : visibleColumns.length}
            className="h-24 text-center"
          >
            No se encontraron resultados
          </TableCell>
        </TableRow>
      );
    }

    // En pantallas pequeñas usamos vista mobile, en grandes vista desktop
    return data.map((item, index) => 
      width < 768 ? renderMobileRow(item, index) : renderDesktopRow(item, index)
    );
  };

  return (
    <div className="space-y-4">
      {searchable && (
        <div className="flex items-center space-x-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>
      )}
      <div className="rounded-lg border overflow-x-auto">
        <Table>
          {width >= 768 && (
            <TableHeader>
              <TableRow>
                {visibleColumns.map((column) => (
                  <TableHead
                    key={column.key}
                    className={cn(
                      column.sortable && "cursor-pointer select-none",
                      "group",
                    )}
                    onClick={() => column.sortable && handleSort(column.key)}
                  >
                    <div className="flex items-center space-x-2">
                      <span>{column.header}</span>
                      {column.sortable && sortConfig?.key === column.key && (
                        <ChevronUp
                          className={cn(
                            "h-4 w-4",
                            sortConfig.direction === "desc" && "rotate-180",
                          )}
                        />
                      )}
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
          )}
          <TableBody>{renderContent()}</TableBody>
        </Table>
      </div>
      <div className="md:block">{renderPagination()}</div>
    </div>
  );
}