/**
 * Autoridades de la Universidad: fuente única para dos secciones.
 *
 *   - TA.04 Autoridades y designaciones: cargo, nombre, DNI y resolución.
 *   - TA.06 Declaraciones juradas: cargo, nombre y DDJJ de cargos.
 *
 * Antes eran dos tablas que repetían las mismas personas. Con una sola lista, al
 * cambiar una autoridad se actualiza en un solo lugar y las dos páginas no se
 * pueden contradecir.
 *
 * Datos entregados por la Secretaría de Planificación (documentos TA.04 y TA.06,
 * información al 30/11/2026, actualizada el 09/12/2026). Publicación del DNI
 * validada por Legal y Técnica.
 * Los PDFs están en public/documentos/<sección>/<año>/.
 */

export interface Documento {
  /** Texto del link: "Res. Rectoral 903/2024" */
  titulo: string;
  /** Ruta pública del PDF */
  archivo: string;
}

export interface Autoridad {
  cargo: string;
  /** Como figura en el documento oficial: APELLIDO, NOMBRE */
  nombre: string;
  dni: string;
  /** Resolución de designación. Sin valor: el área todavía no la entregó */
  designacion?: Documento;
  /** Última DDJJ de cargos presentada. Sin valor: todavía no se entregó */
  ddjjCargos?: Documento;
}

const RES_JEG_060: Documento = {
  titulo: "Res. JEG UNLaR 060/2024",
  archivo:
    "/documentos/autoridades-y-designaciones/2024/res-jeg-060-2024-proclamacion-de-autoridades.pdf",
};

const resolucion = (numero: string, anio: string): Documento => ({
  titulo: `Res. Rectoral ${numero}/${anio}`,
  archivo: `/documentos/autoridades-y-designaciones/${anio}/res-rectoral-${numero.padStart(3, "0")}-${anio}.pdf`,
});

const ddjj = (archivo: string, anio: string): Documento => ({
  titulo: `DDJJ de cargos ${anio}`,
  archivo: `/documentos/declaraciones-juradas/${anio}/${archivo}.pdf`,
});

/** Rectora y Vicerrector: se muestran destacados en TA.04 */
export const conduccion: Autoridad[] = [
  {
    cargo: "Rectora",
    nombre: "ALBAREZ GOMEZ, NATALIA CELESTE",
    dni: "28087561",
    designacion: RES_JEG_060,
    ddjjCargos: ddjj("ddjj-cargos-albarez-gomez-natalia-2026", "2026"),
  },
  {
    cargo: "Vicerrector",
    nombre: "OVIEDO, LUIS OSCAR",
    dni: "22135412",
    designacion: RES_JEG_060,
    ddjjCargos: ddjj("ddjj-cargos-oviedo-luis-oscar-2026", "2026"),
  },
];

/** Decanos y autoridades superiores, en el orden del documento oficial */
export const autoridades: Autoridad[] = [
  {
    cargo:
      "Decana del Departamento Académico de Ciencias Sociales, Jurídicas y Económicas",
    nombre: "PERALTA DE LA FUENTE, MARIA INES",
    dni: "22443143",
    designacion: RES_JEG_060,
    ddjjCargos: ddjj("ddjj-cargos-peralta-de-la-fuente-maria-ines-2026", "2026"),
  },
  {
    cargo: "Decana del Departamento Académico de Ciencias de la Salud",
    nombre: "FERYALA, CECILIA SARA",
    dni: "17891064",
    designacion: RES_JEG_060,
    ddjjCargos: ddjj("ddjj-cargos-feryala-cecilia-2026", "2026"),
  },
  {
    cargo:
      "Decano del Departamento Académico de Ciencias Exactas, Físicas y Naturales",
    nombre: "MOLINA, MIGUEL ANGEL",
    dni: "20613239",
    designacion: RES_JEG_060,
    ddjjCargos: ddjj("ddjj-cargos-molina-miguel-angel-2026", "2026"),
  },
  {
    cargo:
      "Decano del Departamento Académico de Ciencias y Tecnologías Aplicadas a la Producción, al Ambiente y al Urbanismo",
    nombre: "CABRERA VILLAFANE, LUIS ALFREDO",
    dni: "25023934",
    designacion: RES_JEG_060,
    ddjjCargos: ddjj("ddjj-cargos-cabrera-villafane-luis-2026", "2026"),
  },
  {
    cargo:
      "Decana del Departamento Académico de Ciencias Humanas y de la Educación",
    nombre: "FERNANDEZ, CYNTHIA NOELIA DEL V",
    dni: "30299193",
    designacion: RES_JEG_060,
    ddjjCargos: ddjj("ddjj-cargos-fernandez-cynthia-noelia-2026", "2026"),
  },
  {
    cargo: "Decana de la Sede Regional Chamical",
    nombre: "QUINTERO, STELLA MARIS",
    dni: "23200863",
    designacion: RES_JEG_060,
    ddjjCargos: ddjj("ddjj-cargos-quintero-stella-maris-2026", "2026"),
  },
  {
    cargo: "Decano de la Sede Regional Aimogasta",
    nombre: "LUNA MERCADO, LUIS EDUARDO",
    dni: "16567182",
    designacion: RES_JEG_060,
    ddjjCargos: ddjj("ddjj-cargos-luna-mercado-luis-2026", "2026"),
  },
  {
    cargo: "Decana de la Sede Regional Catuna",
    nombre: "MUÑOZ, GLADYS VIVIANA",
    dni: "20741767",
    designacion: RES_JEG_060,
    ddjjCargos: ddjj("ddjj-cargos-munoz-gladys-2026", "2026"),
  },
  {
    cargo: "Decano de la Sede Regional Villa Unión",
    nombre: "BRAC, LUIS ANGEL",
    dni: "23200851",
    designacion: RES_JEG_060,
    ddjjCargos: ddjj("ddjj-cargos-brac-luis-angel-2026", "2026"),
  },
  {
    cargo: "Decana de la Sede Regional Chepes",
    nombre: "LUCERO, NANCY BEATRIZ",
    dni: "24556658",
    designacion: RES_JEG_060,
    ddjjCargos: ddjj("ddjj-cargos-lucero-nancy-2026", "2026"),
  },
  {
    cargo: "Delegado Académico de Vinchina",
    nombre: "ORMEÑO, HUMBERTO PATRICIO",
    dni: "20110656",
    designacion: resolucion("58", "2025"),
    ddjjCargos: ddjj("ddjj-cargos-ormeno-patricio-2026", "2026"),
  },
  {
    cargo: "Delegado Académico de Olta",
    nombre: "OLIVA, CARLOS MATIAS",
    dni: "30158664",
    designacion: resolucion("952", "2024"),
    ddjjCargos: ddjj("ddjj-cargos-oliva-carlos-m-2026", "2026"),
  },
  {
    cargo: "Delegada Académica de Ulapes",
    nombre: "ARCE, CARMEN ESTER",
    dni: "24456718",
    designacion: resolucion("953", "2024"),
    ddjjCargos: ddjj("ddjj-cargos-arce-carmen-e-2025", "2025"),
  },
  {
    cargo: "Delegada Académica de Tama",
    nombre: "CHUMBITA, SYLVIA ERNESTINA",
    dni: "36769180",
    designacion: resolucion("363", "2024"),
  },
  {
    cargo: "Secretaria de Planificación y Autoevaluación",
    nombre: "LLORENTE, MARIA DE LAS NIEVES",
    dni: "31089529",
    designacion: resolucion("337", "2025"),
    ddjjCargos: ddjj("ddjj-cargos-llorente-maria-de-las-n-2026", "2026"),
  },
  {
    cargo: "Secretario Administrativo Financiero a/c",
    nombre: "PERALTA, DANIEL ALBERTO",
    dni: "22013819",
    designacion: resolucion("300", "2026"),
    ddjjCargos: ddjj("ddjj-cargos-peralta-daniel-a-2026", "2026"),
  },
  {
    cargo: "Secretaria Legal y Técnica",
    nombre: "DIAZ FERNANDEZ, ESTELLY MARY",
    dni: "29387275",
    designacion: resolucion("537", "2025"),
    ddjjCargos: ddjj("ddjj-cargos-diaz-fernandez-estelly-2026", "2026"),
  },
  {
    cargo: "Secretario Relator Técnico del Consejo Superior",
    nombre: "AZCURRA, JOSE NICOLAS",
    dni: "10649143",
    designacion: resolucion("907", "2024"),
  },
  {
    cargo: "Secretario de Asuntos Académicos",
    nombre: "VERA, LUIS ANDRES",
    dni: "26740478",
    designacion: resolucion("905", "2024"),
    ddjjCargos: ddjj("ddjj-cargos-vera-luis-andres-2026", "2026"),
  },
  {
    cargo: "Secretaria de Posgrado y Graduados",
    nombre: "SCHAB, SILVINA VALERIA",
    dni: "22906273",
    ddjjCargos: ddjj("ddjj-cargos-schab-silvina-valeria-2026", "2026"),
  },
  {
    cargo: "Secretaria de Ciencia y Tecnología a/c",
    nombre: "MERCADO, ASTRID",
    dni: "26546678",
    designacion: resolucion("1129", "2025"),
    ddjjCargos: ddjj("ddjj-cargos-mercado-astrid-2025", "2025"),
  },
  {
    cargo: "Secretario General a/c",
    nombre: "MEDIAVILLA, CARLOS HECTOR",
    dni: "28349070",
    designacion: resolucion("903", "2024"),
    ddjjCargos: ddjj("ddjj-cargos-mediavilla-carlos-2026", "2026"),
  },
  {
    cargo: "Secretario de Asuntos Nodocentes a/c",
    nombre: "FORNERIS, LEONARDO NICOLAS",
    dni: "26771456",
    designacion: resolucion("906", "2024"),
    ddjjCargos: ddjj("ddjj-cargos-forneris-leonardo-2026", "2026"),
  },
  {
    cargo: "Secretaria de Extensión Universitaria a/c",
    nombre: "NUÑEZ, IRMA ALEJANDRA",
    dni: "32681595",
    designacion: resolucion("910", "2024"),
    ddjjCargos: ddjj("ddjj-cargos-nunez-irma-2026", "2026"),
  },
  {
    cargo: "Secretaria de Asuntos Estudiantiles a/c",
    nombre: "DÍAZ MUÑOZ, ABRIL MICAELA",
    dni: "43059012",
    designacion: resolucion("120", "2026"),
    ddjjCargos: ddjj("ddjj-cargos-dia-munoz-abril-2026", "2026"),
  },
  {
    cargo: "Secretario de Relaciones Institucionales a/c",
    nombre: "DIAZ, ISAÍAS MAXIMILIANO",
    dni: "39731077",
    designacion: resolucion("1116", "2025"),
    ddjjCargos: ddjj("ddjj-cargos-diaz-isaias-2026", "2026"),
  },
  {
    cargo: "Director del Hospital Escuela y de Clínicas Virgen María de Fátima",
    nombre: "PERALTA, FEDERICO AGUSTIN",
    dni: "29603927",
    designacion: resolucion("541", "2025"),
    ddjjCargos: ddjj("ddjj-cargos-peralta-federico-agustin-2026", "2026"),
  },
  {
    cargo: "Directora del Colegio Preuniversitario General San Martín",
    nombre: "ÁVILA, ROSARIO",
    dni: "38222427",
    designacion: resolucion("722", "2025"),
    ddjjCargos: ddjj("ddjj-cargos-avila-rosario-2026", "2026"),
  },
];
