export interface AmbitoOption {
  value: string;
  label: string;
}

export interface MateriaOption {
  value: string;
  label: string;
  ambito: string;
}

export interface SubmateriaOption {
  value: string;
  label: string;
  ambito: string;
  materia: string;
}

export const AMBITOS: AmbitoOption[] = [
  { value: "agricola", label: "Agrícola y Forestal" },
  { value: "pecuaria", label: "Pecuaria" },
  { value: "recursos_naturales", label: "Recursos Naturales Renovables" },
  { value: "semillas", label: "Semillas" },
];

export const MATERIAS: MateriaOption[] = [
  { value: "sanidad_vegetal", label: "Sanidad Vegetal", ambito: "agricola" },
  { value: "plaguicidas", label: "Plaguicidas", ambito: "agricola" },
  { value: "fertilizantes", label: "Fertilizantes", ambito: "agricola" },
  { value: "vinas_vinos", label: "Viñas y Vinos", ambito: "agricola" },
  {
    value: "sanidad_viveros",
    label: "Sanidad de Viveros y Depósitos de Plantas",
    ambito: "agricola",
  },
  {
    value: "importacion_exportacion",
    label: "Importación y Exportación",
    ambito: "agricola",
  },
  {
    value: "transacciones_comerciales",
    label: "Transacciones Comerciales",
    ambito: "agricola",
  },
  {
    value: "transacciones_comerciales_maiz",
    label: "Transacciones Comerciales - Maíz",
    ambito: "agricola",
  },
  {
    value: "transacciones_comerciales_trigo",
    label: "Transacciones Comerciales - Trigo",
    ambito: "agricola",
  },
  {
    value: "transacciones_comerciales_uva_vinifera",
    label: "Transacciones Comerciales - Uva Vinífera",
    ambito: "agricola",
  },
  { value: "ogm", label: "OGM", ambito: "agricola" },

  { value: "sanidad_animal", label: "Sanidad Animal", ambito: "pecuaria" },
  {
    value: "medicamentos_vet",
    label: "Medicamentos Veterinarios",
    ambito: "pecuaria",
  },
  {
    value: "alimentos_animales",
    label: "Alimentos para Animales",
    ambito: "pecuaria",
  },
  { value: "ley_carne", label: "Ley de la Carne", ambito: "pecuaria" },
  { value: "bienestar_animal", label: "Bienestar Animal", ambito: "pecuaria" },

  {
    value: "fauna_silvestre",
    label: "Vida Silvestre - Fauna",
    ambito: "recursos_naturales",
  },
  {
    value: "flora_silvestre",
    label: "Vida Silvestre - Flora",
    ambito: "recursos_naturales",
  },
  { value: "cites", label: "CITES", ambito: "recursos_naturales" },
  {
    value: "bosque_nativo",
    label: "Bosque Nativo",
    ambito: "recursos_naturales",
  },
  {
    value: "agrigultura_organica",
    label: "Agricultura Orgánica",
    ambito: "recursos_naturales",
  },
  { value: "srids-s", label: "SRIDS-S", ambito: "recursos_naturales" },

  { value: "comercio", label: "Comercio", ambito: "semillas" },
];

export const SUBMATERIAS: SubmateriaOption[] = [
  // Sanidad Vegetal
  {
    value: "pnsp",
    label: "Programa nacional de la papa (PNSP)",
    ambito: "agricola",
    materia: "sanidad_vegetal",
  },
  {
    value: "ppv_noctilio",
    label: "Control oficial PPV Control oficial Sirex noctilio",
    ambito: "agricola",
    materia: "sanidad_vegetal",
  },
  {
    value: "fusarium",
    label: "Control oficial Fusarium circinatum",
    ambito: "agricola",
    materia: "sanidad_vegetal",
  },
  {
    value: "leptocybe",
    label: "Control oficial Leptocybe invasa",
    ambito: "agricola",
    materia: "sanidad_vegetal",
  },
  {
    value: "pissodes",
    label: "Control oficial Pissodes castaneus",
    ambito: "agricola",
    materia: "sanidad_vegetal",
  },
  {
    value: "lobesia",
    label: "Programa Nacional Lobesia botrana",
    ambito: "agricola",
    materia: "sanidad_vegetal",
  },
  {
    value: "moscas_fruta",
    label: "Programa Nacional Moscas de la fruta",
    ambito: "agricola",
    materia: "sanidad_vegetal",
  },
  {
    value: "halyomorpha",
    label: "Control Oficial Halyomorpha halys",
    ambito: "agricola",
    materia: "sanidad_vegetal",
  },
  {
    value: "otros_agricolas",
    label: "Otros controles oficiales agrícolas",
    ambito: "agricola",
    materia: "sanidad_vegetal",
  },
  {
    value: "otros_forestales",
    label: "Otros controles oficiales forestales",
    ambito: "agricola",
    materia: "sanidad_vegetal",
  },
  {
    value: "otros_sanidad_agricola",
    label: "Otros en sanidad agrícola",
    ambito: "agricola",
    materia: "sanidad_vegetal",
  },
  {
    value: "otros_sanidad_forestal",
    label: "Otros en sanidad forestal",
    ambito: "agricola",
    materia: "sanidad_vegetal",
  },
  {
    value: "lymantria",
    label: "Lymantria dispar",
    ambito: "agricola",
    materia: "sanidad_vegetal",
  },
  {
    value: "aeronaves",
    label: "Desinsectación de aeronaves",
    ambito: "agricola",
    materia: "sanidad_vegetal",
  },
  {
    value: "embalajes_madera",
    label: "Fiscalización de embalajes de madera",
    ambito: "agricola",
    materia: "sanidad_vegetal",
  },
  {
    value: "equipaje_fronterizo_sv",
    label:
      "Control de equipaje acompañado y medios de transporte control fronterizo.",
    ambito: "agricola",
    materia: "sanidad_vegetal",
  },

  // Plaguicida
  {
    value: "comercio_plaguicidas",
    label: "Comercio de Plaguicidas",
    ambito: "agricola",
    materia: "plaguicidas",
  },
  {
    value: "almacenamiento_plaguicidas",
    label: "Uso y/o almacenamiento de Plaguicidas",
    ambito: "agricola",
    materia: "plaguicidas",
  },
  {
    value: "formulacion_plaguicidas",
    label: "Formulación de plaguicidas",
    ambito: "agricola",
    materia: "plaguicidas",
  },
  {
    value: "equipaje_fronterizo_plag",
    label:
      "Control de equipaje acompañado y medios de transporte control fronterizo.",
    ambito: "agricola",
    materia: "plaguicidas",
  },

  // Fertilizantes
  {
    value: "comercio_fertilizantes",
    label: "Comercio de Fertilizantes",
    ambito: "agricola",
    materia: "fertilizantes",
  },
  {
    value: "fabricacion_fertilizantes",
    label: "Fabricación de Fertilizantes",
    ambito: "agricola",
    materia: "fertilizantes",
  },
  {
    value: "equipaje_fronterizo_fert",
    label:
      "Control de equipaje acompañado y medios de transporte control fronterizo",
    ambito: "agricola",
    materia: "fertilizantes",
  },

  // Viñas y Vinos
  {
    value: "productores_alcoholicas",
    label: "Productores de bebidas alcohólicas",
    ambito: "agricola",
    materia: "vinas_vinos",
  },
  {
    value: "distribuidores_alcoholicas",
    label: "Distribuidores de bebidas alcohólicas",
    ambito: "agricola",
    materia: "vinas_vinos",
  },
  {
    value: "otras_instancias_alcoholicas",
    label: "Otras instancias de bebidas alcohólicas",
    ambito: "agricola",
    materia: "vinas_vinos",
  },
  {
    value: "operativo_vendimia",
    label: "Operativo de vendimia",
    ambito: "agricola",
    materia: "vinas_vinos",
  },
  {
    value: "plantas_vides",
    label: "Plantas de vides",
    ambito: "agricola",
    materia: "vinas_vinos",
  },
  {
    value: "plantas_pisqueras",
    label: "Plantas pisqueras",
    ambito: "agricola",
    materia: "vinas_vinos",
  },
  {
    value: "agua_enologica",
    label: "Empleo de agua como práctica enológica",
    ambito: "agricola",
    materia: "vinas_vinos",
  },
  {
    value: "equipaje_fronterizo_vinos",
    label:
      "Control de equipaje acompañado y medios de transporte control fronterizo.",
    ambito: "agricola",
    materia: "vinas_vinos",
  },
  {
    value: "importacion_transito_frontera",
    label:
      "Control de importación y tránsito en frontera (Solo aplica para aguardientes provenientes de Perú etiquetados como pisco que infringen el Decreto N° 521 de la Ley 18.455)",
    ambito: "agricola",
    materia: "vinas_vinos",
  },

  // Sanidad de Viveros y Depósitos de Plantas
  {
    value: "viveros",
    label: "Viveros",
    ambito: "agricola",
    materia: "sanidad_viveros",
  },
  {
    value: "depositos_plantas",
    label: "Depósitos de plantas",
    ambito: "agricola",
    materia: "sanidad_viveros",
  },

  // Importación y Exportación
  {
    value: "cuarentena_post_entrada",
    label: "Cuarentena Post Entrada",
    ambito: "agricola",
    materia: "importacion_exportacion",
  },
  {
    value: "certificacion_fitosanitaria",
    label: "Certificación Fitosanitaria de Exportación",
    ambito: "agricola",
    materia: "importacion_exportacion",
  },
  {
    value: "embalaje_madera_nimf15",
    label: "Material de Embalaje de Madera de Exportación-Importación NIMF15",
    ambito: "agricola",
    materia: "importacion_exportacion",
  },
  {
    value: "productos_regulados",
    label: "Importación y Tránsito de Productos Regulados",
    ambito: "agricola",
    materia: "importacion_exportacion",
  },
  {
    value: "ocbos",
    label:
      "Control de importaciones de OCBOs (Organismos de control biológico y otros benéficos)",
    ambito: "agricola",
    materia: "importacion_exportacion",
  },
  {
    value: "monitoreo_laboratorios",
    label:
      "Actividades de Monitoreo, Muestreo y Análisis de Laboratorios Autorizados",
    ambito: "agricola",
    materia: "importacion_exportacion",
  },
  {
    value: "maquinaria_agricola",
    label: "Maquinaria usada agrícola y forestal",
    ambito: "agricola",
    materia: "importacion_exportacion",
  },

  // Transacciones comerciales
  {
    value: "laboratorio_calibrador",
    label: "Laboratorio calibrador",
    ambito: "agricola",
    materia: "transacciones_comerciales",
  },

  // Transacciones comerciales - Maíz
  {
    value: "maiz_agroindustria",
    label: "Agroindustria o intermediario",
    ambito: "agricola",
    materia: "transacciones_comerciales_maiz",
  },
  {
    value: "maiz_lab_ensayo",
    label: "Laboratorio ensayo",
    ambito: "agricola",
    materia: "transacciones_comerciales_maiz",
  },
  {
    value: "maiz_lab_arbitrador",
    label: "Laboratorio ensayo arbitrador",
    ambito: "agricola",
    materia: "transacciones_comerciales_maiz",
  },
  {
    value: "maiz_veedores",
    label: "Veedores",
    ambito: "agricola",
    materia: "transacciones_comerciales_maiz",
  },

  // Transacciones comerciales - Trigo
  {
    value: "trigo_agroindustria",
    label: "Agroindustria o intermediario",
    ambito: "agricola",
    materia: "transacciones_comerciales_trigo",
  },
  {
    value: "trigo_lab_ensayo",
    label: "Laboratorio ensayo",
    ambito: "agricola",
    materia: "transacciones_comerciales_trigo",
  },
  {
    value: "trigo_lab_arbitrador",
    label: "Laboratorio ensayo arbitrador",
    ambito: "agricola",
    materia: "transacciones_comerciales_trigo",
  },
  {
    value: "trigo_veedores",
    label: "Veedores",
    ambito: "agricola",
    materia: "transacciones_comerciales_trigo",
  },

  // Transacciones comerciales - Uva vinífera
  {
    value: "uva_agroindustria",
    label: "Agroindustria o intermediario",
    ambito: "agricola",
    materia: "transacciones_comerciales_uva_vinifera",
  },
  {
    value: "uva_lab_ensayo",
    label: "Laboratorio ensayo",
    ambito: "agricola",
    materia: "transacciones_comerciales_uva_vinifera",
  },
  {
    value: "uva_lab_arbitrador",
    label: "Laboratorio ensayo arbitrador",
    ambito: "agricola",
    materia: "transacciones_comerciales_uva_vinifera",
  },
  {
    value: "uva_veedores",
    label: "Veedores",
    ambito: "agricola",
    materia: "transacciones_comerciales_uva_vinifera",
  },

  // OGM
  {
    value: "ogm_prefloracion",
    label: "Predios en prefloración/floración (Inspección)",
    ambito: "agricola",
    materia: "ogm",
  },
  {
    value: "ogm_cosecha",
    label: "Predios en cosecha",
    ambito: "agricola",
    materia: "ogm",
  },
  {
    value: "ogm_post_cosecha",
    label: "Predios en post cosecha (Inspección)",
    ambito: "agricola",
    materia: "ogm",
  },
  {
    value: "ogm_monitoreo",
    label: "Predios en monitoreo",
    ambito: "agricola",
    materia: "ogm",
  },
  {
    value: "ogm_depositos",
    label: "Depósitos de material de propagación",
    ambito: "agricola",
    materia: "ogm",
  },
  {
    value: "ogm_plantas_seleccionadoras",
    label: "Plantas seleccionadoras",
    ambito: "agricola",
    materia: "ogm",
  },
  {
    value: "ogm_destruccion",
    label: "Lugares de destrucción de subproductos, remanentes y descartes",
    ambito: "agricola",
    materia: "ogm",
  },
  {
    value: "ogm_no_autorizado",
    label: "Presencia de OGM no autorizado",
    ambito: "agricola",
    materia: "ogm",
  },

  // Fauna Silvestre
  {
    value: "cazadores",
    label: "Cazadores",
    ambito: "recursos_naturales",
    materia: "fauna_silvestre",
  },
  {
    value: "caza_captura",
    label: "Caza o captura",
    ambito: "recursos_naturales",
    materia: "fauna_silvestre",
  },
  {
    value: "lagomorfos_roedores",
    label: "Control de lagomorfos y roedores",
    ambito: "recursos_naturales",
    materia: "fauna_silvestre",
  },
  {
    value: "tenedores_fauna",
    label: "Tenedores de fauna silvestre",
    ambito: "recursos_naturales",
    materia: "fauna_silvestre",
  },
  {
    value: "otros_fauna",
    label: "Otros",
    ambito: "recursos_naturales",
    materia: "fauna_silvestre",
  },

  // Flora Silvestre
  {
    value: "copihue",
    label: "Copihue",
    ambito: "recursos_naturales",
    materia: "flora_silvestre",
  },
  {
    value: "quillay",
    label: "Quillay",
    ambito: "recursos_naturales",
    materia: "flora_silvestre",
  },
  {
    value: "palma_chilena",
    label: "Palma chilena",
    ambito: "recursos_naturales",
    materia: "flora_silvestre",
  },
  {
    value: "sphagnum",
    label: "Sphagnum magellanicum",
    ambito: "recursos_naturales",
    materia: "flora_silvestre",
  },
  {
    value: "otras_especies_flora",
    label: "Otras especies",
    ambito: "recursos_naturales",
    materia: "flora_silvestre",
  },

  // Agricultura Orgánica
  {
    value: "comercializador_organico",
    label: "Comercializador",
    ambito: "recursos_naturales",
    materia: "agricultura_organica",
  },
  {
    value: "importador_organico",
    label: "Importador",
    ambito: "recursos_naturales",
    materia: "agricultura_organica",
  },
  {
    value: "exportador_organico",
    label: "Exportador",
    ambito: "recursos_naturales",
    materia: "agricultura_organica",
  },
  {
    value: "procesador_organico",
    label: "Procesador",
    ambito: "recursos_naturales",
    materia: "agricultura_organica",
  },
  {
    value: "productor_organico",
    label: "Productor",
    ambito: "recursos_naturales",
    materia: "agricultura_organica",
  },
  {
    value: "no_operador",
    label: "No operador",
    ambito: "recursos_naturales",
    materia: "agricultura_organica",
  },
  {
    value: "entidad_certificacion",
    label: "Entidad de certificación",
    ambito: "recursos_naturales",
    materia: "agricultura_organica",
  },

  // SIRDS-S
  {
    value: "plan_manejo",
    label: "Plan de Manejo",
    ambito: "recursos_naturales",
    materia: "srids-s",
  },

  // Sanidad Animal
  {
    value: "actividad_apicola",
    label: "Actividad apícola",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "loque_americana",
    label: "Loque americana",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "brucelosis_bovina",
    label: "Brucelosis bovina",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "campos_pastoreo",
    label: "Campos de pastoreo cordillerano",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "cuarentenas",
    label: "Cuarentenas",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "equipaje_fronterizo_sa",
    label:
      "Control de equipaje acompañado y medios de transporte control fronterizo",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "importacion_transito_frontera_sa",
    label: "Control de importación y tránsito en frontera",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "ferias_ganaderas",
    label: "Ferias ganaderas",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "lugares_concentracion_ganado",
    label: "Lugares de concentración de ganado",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "otros_controles_oficiales_sa",
    label: "Otros controles oficiales",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "prrs",
    label: "Síndrome respiratorio y disgenésico (PRRS)",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "tuberculosis",
    label: "Tuberculosis",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "rodeo",
    label: "Rodeo",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "otros_sanidad_animal",
    label: "Otros sanidad animal",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "trazabilidad_faenadoras",
    label: "Trazabilidad Faenadoras y CFA",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "trazabilidad_ferias",
    label: "Trazabilidad Ferias ganaderas",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "trazabilidad_predios",
    label: "Trazabilidad Predios",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "trazabilidad_proveedor",
    label: "Trazabilidad Proveedor - distribuidor",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "trazabilidad_rodeos",
    label: "Trazabilidad Rodeos y medialuna",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },
  {
    value: "trazabilidad_transporte",
    label: "Trazabilidad Transporte de animales",
    ambito: "pecuaria",
    materia: "sanidad_animal",
  },

  // Medicamentos Veterinarios
  {
    value: "control_series_biologicos",
    label: "Control de series de medicamentos biológicos",
    ambito: "pecuaria",
    materia: "medicamentos_vet",
  },
  {
    value: "comercio_expendio_vet",
    label: "Comercio expendio de Medicamentos Veterinarios",
    ambito: "pecuaria",
    materia: "medicamentos_vet",
  },
  {
    value: "comercio_importadores_vet",
    label: "Comercio importadores de medicamentos veterinarios",
    ambito: "pecuaria",
    materia: "medicamentos_vet",
  },
  {
    value: "fabricacion_control_calidad",
    label: "Fabricación y control de calidad",
    ambito: "pecuaria",
    materia: "medicamentos_vet",
  },
  {
    value: "tenencia_uso_vet",
    label: "Tenencia y uso",
    ambito: "pecuaria",
    materia: "medicamentos_vet",
  },
  {
    value: "otros_vet",
    label: "Otros",
    ambito: "pecuaria",
    materia: "medicamentos_vet",
  },
  {
    value: "equipaje_fronterizo_vet",
    label:
      "Control de equipaje acompañado y medios de transporte control fronterizo",
    ambito: "pecuaria",
    materia: "medicamentos_vet",
  },
  {
    value: "importacion_transito_frontera_vet",
    label: "Control de importación y tránsito en frontera",
    ambito: "pecuaria",
    materia: "medicamentos_vet",
  },

  // Alimentos para Animales
  {
    value: "fabricas_medicados_aves",
    label:
      "Fábricas de alimentos y suplementos medicados para aves, cerdos y peces",
    ambito: "pecuaria",
    materia: "alimentos_animales",
  },
  {
    value: "fabricas_no_medicados_aves",
    label:
      "Fábricas de alimentos y suplementos no medicados para aves, cerdos y peces",
    ambito: "pecuaria",
    materia: "alimentos_animales",
  },
  {
    value: "fabricas_mascotas",
    label: "Fábricas de alimentos y suplementos para mascotas",
    ambito: "pecuaria",
    materia: "alimentos_animales",
  },
  {
    value: "fabricas_rumiantes",
    label: "Fábricas de alimentos y suplementos para rumiantes",
    ambito: "pecuaria",
    materia: "alimentos_animales",
  },
  {
    value: "fabricas_ingredientes",
    label: "Fábricas de ingredientes de origen animal terrestre",
    ambito: "pecuaria",
    materia: "alimentos_animales",
  },
  {
    value: "fabricas_harina_pescado",
    label: "Fábricas de harina de pescado",
    ambito: "pecuaria",
    materia: "alimentos_animales",
  },
  {
    value: "fabricas_medicados_aves_2",
    label:
      "Fábricas de alimentos y suplementos medicados para aves, cerdos y peces",
    ambito: "pecuaria",
    materia: "alimentos_animales",
  },
  {
    value: "fabricas_no_medicados_carne",
    label:
      "Fábricas de alimentos y suplementos no medicados para aves de carne",
    ambito: "pecuaria",
    materia: "alimentos_animales",
  },
  {
    value: "fabricas_aditivos",
    label: "Fábricas de aditivos",
    ambito: "pecuaria",
    materia: "alimentos_animales",
  },
  {
    value: "importadores_alimentos",
    label: "Importadores de alimentos",
    ambito: "pecuaria",
    materia: "alimentos_animales",
  },
  {
    value: "locales_expendio",
    label: "Locales de expendio",
    ambito: "pecuaria",
    materia: "alimentos_animales",
  },
  {
    value: "bodegas_almacenamiento",
    label:
      "Bodegas de almacenamiento terrestres de alimentos para animales (alimentos completos o balanceados, suplementos, aditivos e ingredientes)",
    ambito: "pecuaria",
    materia: "alimentos_animales",
  },
  {
    value: "equipaje_fronterizo_alim",
    label:
      "Control de equipaje acompañado y medios de transporte control fronterizo",
    ambito: "pecuaria",
    materia: "alimentos_animales",
  },
  {
    value: "importacion_transito_frontera_alim",
    label: "Control de importación y tránsito en frontera",
    ambito: "pecuaria",
    materia: "alimentos_animales",
  },

  // Ley de Carne
  {
    value: "matadero",
    label: "Matadero",
    ambito: "pecuaria",
    materia: "ley_carne",
  },
  {
    value: "faenamiento_autoconsumo",
    label: "Faenamiento para autoconsumo",
    ambito: "pecuaria",
    materia: "ley_carne",
  },
  {
    value: "plantas_despostadoras",
    label: "Plantas despostadoras",
    ambito: "pecuaria",
    materia: "ley_carne",
  },
  {
    value: "establecimientos_frigorificos",
    label: "Establecimientos frigoríficos",
    ambito: "pecuaria",
    materia: "ley_carne",
  },
  {
    value: "supermercados",
    label: "Supermercados",
    ambito: "pecuaria",
    materia: "ley_carne",
  },
  {
    value: "carniceria_independiente",
    label: "Carnicería independiente",
    ambito: "pecuaria",
    materia: "ley_carne",
  },
  {
    value: "cadena_carniceria",
    label: "Cadena de carnicería",
    ambito: "pecuaria",
    materia: "ley_carne",
  },
  {
    value: "procesadores_carnes",
    label: "Procesadores de carnes",
    ambito: "pecuaria",
    materia: "ley_carne",
  },
  {
    value: "transporte_ganado_bovino",
    label: "Transporte de ganado bovino",
    ambito: "pecuaria",
    materia: "ley_carne",
  },
  {
    value: "transporte_carnes",
    label: "Transporte de carnes",
    ambito: "pecuaria",
    materia: "ley_carne",
  },
  {
    value: "entidad_certificadora_carne",
    label: "Entidad certificadora",
    ambito: "pecuaria",
    materia: "ley_carne",
  },
  {
    value: "importacion_transito_frontera_carne",
    label: "Control de importación y tránsito en frontera",
    ambito: "pecuaria",
    materia: "ley_carne",
  },

  // Bienestar Animal
  {
    value: "bienestar_beneficio",
    label: "Protección de los animales al momento de su beneficio",
    ambito: "pecuaria",
    materia: "bienestar_animal",
  },
  {
    value: "bienestar_transporte",
    label: "Protección de los animales al momento del transporte",
    ambito: "pecuaria",
    materia: "bienestar_animal",
  },
  {
    value: "bienestar_produccion",
    label:
      "Protección de los animales en la producción industrial y otros lugares de mantención",
    ambito: "pecuaria",
    materia: "bienestar_animal",
  },

  // Comercio de Semillas
  {
    value: "comercio_semillas",
    label: "Comercio de semillas",
    ambito: "semillas",
    materia: "comercio",
  },
  {
    value: "comercio_plantas_frutales",
    label: "Comercio de plantas frutales",
    ambito: "semillas",
    materia: "comercio",
  },
  {
    value: "importacion_transito_frontera_semillas",
    label: "Control de importación y tránsito en frontera",
    ambito: "semillas",
    materia: "comercio",
  },
  {
    value: "semilleros_papas",
    label: "Semilleros corrientes de papas",
    ambito: "semillas",
    materia: "comercio",
  },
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
