export interface AmbitoOption {
  value: string;
  label: string;
}

export interface MateriaOption {
  value: string;
  label: string;
  ambito: string;
}

export const AMBITOS: AmbitoOption[] = [
  { value: "agricola", label: "Agrícola" },
  { value: "pecuaria", label: "Pecuaria" },
  { value: "recursos_naturales", label: "Recursos Naturales Renovables" },
  { value: "semillas", label: "Semillas" },
];

export const MATERIAS: MateriaOption[] = [
  { value: "proteccion_agricola", label: "Protección Agrícola", ambito: "agricola" },
  { value: "inocuidad_alimentaria", label: "Inocuidad Alimentaria", ambito: "agricola" },
  { value: "recursos_naturales", label: "Recursos Naturales", ambito: "agricola" },
  { value: "fertilizantes_plaguicidas", label: "Fertilizantes y Plaguicidas", ambito: "agricola" },
  
  { value: "salud_animal", label: "Salud Animal", ambito: "pecuaria" },
  { value: "inocuidad_pecuaria", label: "Inocuidad Pecuaria", ambito: "pecuaria" },
  { value: "bienestar_animal", label: "Bienestar Animal", ambito: "pecuaria" },
  { value: "productos_pecuarios", label: "Productos Pecuarios", ambito: "pecuaria" },
  
  { value: "fauna_silvestre", label: "Fauna Silvestre", ambito: "recursos_naturales" },
  { value: "flora_silvestre", label: "Flora Silvestre", ambito: "recursos_naturales" },
  { value: "cites", label: "CITES", ambito: "recursos_naturales" },
  { value: "bosque_nativo", label: "Bosque Nativo", ambito: "recursos_naturales" },
  
  { value: "certificacion_semillas", label: "Certificación de Semillas", ambito: "semillas" },
  { value: "fiscalizacion_semillas", label: "Fiscalización de Semillas", ambito: "semillas" },
  { value: "importacion_semillas", label: "Importación de Semillas", ambito: "semillas" },
  { value: "comercializacion_semillas", label: "Comercialización de Semillas", ambito: "semillas" },
];

export const ATRIBUTOS: AmbitoOption[] = [
  { value: "embalsamado", label: "Embalsamado" },
  { value: "muerto", label: "Muerto" },
  { value: "partes", label: "Partes" },
  { value: "pieza_unidad", label: "Pieza/Unidad" },
  { value: "otro", label: "Otro" },
  { value: "vivo", label: "Vivo" },
];

export const UNIDADES_MEDIDA: AmbitoOption[] = [
  { value: "gramos", label: "Gramos" },
  { value: "kilos", label: "Kilos" },
  { value: "litros", label: "Litros" },
  { value: "unidades", label: "Unidades" },
  { value: "metros", label: "Metros" },
  { value: "metros_cubicos", label: "Metros Cúbicos" },
  { value: "otras", label: "Otras" },
];
