/**
 * Fuente única de la estructura del portal (v3).
 *
 * De acá salen el menú, la home, las portadas de cada bloque, las migas y las
 * páginas de cada sección: agregar, mover o renombrar una sección se hace en un
 * solo lugar.
 *
 * Estructura aprobada por la Secretaría Legal y Técnica y la Secretaría de
 * Planificación (diciembre de 2026): dos bloques, Transparencia Activa y
 * Transparencia Proactiva. Referencia: Ley 27.275, art. 32.
 */

/**
 * Los dos grandes bloques del portal. Cada uno tiene su propia página de
 * presentación (TA.01 Portada y TP.00 Carátula).
 * El orden de este array es el orden del menú y de la home.
 */
export const bloques = [
  {
    id: "activa",
    slug: "transparencia-activa",
    codigo: "TA.01",
    titulo: "Transparencia Activa",
    descripcion:
      "Información que la Universidad publica por obligación de la Ley 27.275 de Acceso a la Información Pública.",
  },
  {
    id: "proactiva",
    slug: "transparencia-proactiva",
    codigo: "TP.00",
    titulo: "Transparencia Proactiva",
    descripcion:
      "Información que la Universidad publica de manera voluntaria, más allá de lo que exige la normativa.",
  },
] as const;

export type Bloque = (typeof bloques)[number];
export type BloqueId = Bloque["id"];

export interface Seccion {
  /**
   * Parte final de la URL: /presupuesto. Es la identidad de la sección: no
   * depende del bloque ni del código, así una sección puede cambiar de lugar
   * sin romper los enlaces que ya circulan.
   */
  slug: string;
  /**
   * Código de la estructura aprobada (TA.08, TP.03). Solo de uso interno: sirve
   * para hablar con Planificación y Legal y Técnica, no se muestra al público.
   */
  codigo: string;
  bloque: BloqueId;
  /** Slug de la sección madre, para las subsecciones (TA.02.a dentro de TA.02) */
  padre?: string;
  /** Título completo, para el encabezado de la página y el menú */
  titulo: string;
  /** Una línea que explica qué va a encontrar la persona */
  descripcion: string;
  /**
   * `true` si la sección tiene contenido propio en su página (texto institucional,
   * un formulario) y no solo una lista de documentos.
   *
   * Sin esto, la tarjeta de la home diría "En proceso de actualización" cuando la
   * lista de documentos está vacía, aunque la página tenga contenido. En un portal
   * de transparencia, decir que algo falta cuando está publicado es un error serio.
   */
  contenidoPropio?: boolean;
}

// Los documentos de cada sección y su fecha de actualización están en
// src/content/documentos/<slug>.yaml. La fecha se calcula a partir del contenido,
// nunca de la fecha del build: esa cambiaría en cada deploy aunque nada cambie.

export const secciones: Seccion[] = [
  // --- Transparencia Activa ------------------------------------------------
  {
    slug: "mision-y-servicios",
    codigo: "TA.02",
    bloque: "activa",
    titulo: "Misión y servicios a la ciudadanía",
    descripcion:
      "Misión y fines de la Universidad, y los servicios que ofrece a la comunidad.",
  },
  {
    slug: "servicios",
    codigo: "TA.02.a",
    bloque: "activa",
    padre: "mision-y-servicios",
    titulo: "Servicios",
    descripcion:
      "Oferta académica, sedes, trámites, hospitales escuela, escuela de oficios, cultura, deportes y medios.",
  },
  {
    slug: "participacion-ciudadana",
    codigo: "TA.03",
    bloque: "activa",
    titulo: "Participación ciudadana",
    descripcion:
      "Espacios en los que la comunidad puede aportar a las decisiones de la Universidad.",
  },
  {
    slug: "autoridades-y-designaciones",
    codigo: "TA.04",
    bloque: "activa",
    titulo: "Autoridades y designaciones",
    descripcion:
      "Autoridades superiores de la Universidad y las resoluciones que las designan.",
  },
  {
    slug: "organigrama-y-personal",
    codigo: "TA.05",
    bloque: "activa",
    titulo: "Organigrama y personal",
    descripcion:
      "Estructura orgánica de la Universidad y listado de su personal.",
  },
  {
    slug: "declaraciones-juradas",
    codigo: "TA.06",
    bloque: "activa",
    titulo: "Declaraciones juradas",
    descripcion:
      "Declaraciones juradas de las autoridades obligadas por la Ley 25.188 de Ética Pública.",
  },
  {
    slug: "escalas-salariales",
    codigo: "TA.07",
    bloque: "activa",
    titulo: "Escalas salariales",
    descripcion:
      "Escalas salariales vigentes del personal docente, nodocente y de las autoridades.",
  },
  {
    slug: "presupuesto",
    codigo: "TA.08",
    bloque: "activa",
    titulo: "Presupuesto",
    descripcion:
      "Presupuesto asignado a la Universidad, su distribución y su ejecución.",
  },
  {
    slug: "transferencias",
    codigo: "TA.09",
    bloque: "activa",
    titulo: "Transferencias",
    descripcion:
      "Becas y subsidios a la investigación y a la extensión otorgados por la Universidad.",
  },
  {
    slug: "compras-y-contrataciones",
    codigo: "TA.10",
    bloque: "activa",
    titulo: "Compras y contrataciones",
    descripcion: "Compras, contrataciones y obras públicas de la Universidad.",
  },
  {
    slug: "gestion-de-la-informacion",
    codigo: "TA.11",
    bloque: "activa",
    titulo: "Gestión de la información",
    descripcion:
      "Sistemas con los que la Universidad registra y gestiona su información.",
  },
  {
    slug: "actos-administrativos",
    codigo: "TA.12",
    bloque: "activa",
    titulo: "Actos administrativos",
    descripcion:
      "Ordenanzas y resoluciones de los órganos de gobierno de la Universidad.",
  },
  {
    slug: "auditorias-y-evaluaciones",
    codigo: "TA.13",
    bloque: "activa",
    titulo: "Auditorías y evaluaciones",
    descripcion:
      "Planes e informes de auditoría y evaluaciones institucionales y de carreras.",
  },
  {
    slug: "permisos-y-concesiones",
    codigo: "TA.14",
    bloque: "activa",
    titulo: "Permisos y concesiones",
    descripcion:
      "Permisos y concesiones de uso de bienes o de prestación de servicios otorgados por la Universidad.",
  },
  {
    slug: "obsequios-y-viajes",
    codigo: "TA.15",
    bloque: "activa",
    titulo: "Obsequios y viajes",
    descripcion:
      "Registro de obsequios y de viajes financiados por terceros a funcionarios públicos.",
  },
  {
    slug: "acordadas-y-sentencias",
    codigo: "TA.16",
    bloque: "activa",
    titulo: "Acordadas y sentencias",
    descripcion:
      "Acordadas, resoluciones y sentencias alcanzadas por la Ley 26.856.",
  },
  {
    slug: "solicitar-informacion",
    codigo: "TA.17",
    bloque: "activa",
    titulo: "Solicitar información",
    descripcion:
      "Cómo pedir información que no esté publicada en este portal, según la Ley 27.275.",
    // La página tiene el formulario de solicitud, aunque no haya documentos cargados
    contenidoPropio: true,
  },
  {
    slug: "datos-abiertos",
    codigo: "TA.18",
    bloque: "activa",
    titulo: "Catálogo de datos abiertos",
    descripcion: "Conjuntos de datos en formatos abiertos y reutilizables.",
  },

  // --- Transparencia Proactiva ---------------------------------------------
  {
    slug: "informes-de-gestion",
    codigo: "TP.01",
    bloque: "proactiva",
    titulo: "Informes de gestión",
    descripcion: "Informes anuales de rendición de cuentas de la gestión.",
  },
  {
    slug: "estadisticas",
    codigo: "TP.02",
    bloque: "proactiva",
    titulo: "Estadísticas",
    descripcion:
      "Indicadores académicos y datos estadísticos de estudiantes y egresados.",
  },
  {
    slug: "planificacion-estrategica",
    codigo: "TP.03",
    bloque: "proactiva",
    titulo: "Planificación estratégica",
    descripcion: "Plan Estratégico Institucional de la Universidad.",
  },
  {
    slug: "gobierno-y-autonomia",
    codigo: "TP.04",
    bloque: "proactiva",
    titulo: "Forma de gobierno y autonomía",
    descripcion:
      "Cómo se gobierna la Universidad: órganos de gobierno, cogobierno y autonomía.",
  },
  {
    slug: "politicas-estrategicas",
    codigo: "TP.05",
    bloque: "proactiva",
    titulo: "Políticas estratégicas",
    descripcion: "Planes de gestión anuales y su seguimiento.",
  },
  {
    slug: "politicas-de-integridad",
    codigo: "TP.06",
    bloque: "proactiva",
    titulo: "Políticas de integridad",
    descripcion:
      "Protocolos, reglamentos y regímenes que promueven la ética y la integridad.",
  },
];

/**
 * Revisa que la estructura sea coherente. Se ejecuta en el build: si devuelve
 * algún error, el build falla y no se publica un portal con el menú roto.
 *
 * Devuelve la lista de problemas encontrados (vacía si está todo bien), en
 * lugar de cortar en el primero: así quien edita ve todos los errores juntos.
 */
export function erroresDeEstructura(lista: Seccion[]): string[] {
  const errores: string[] = [];
  const slugs = new Set<string>();
  const codUnic = new Set<string>();
  for (const s of lista) {
    if (slugs.has(s.slug)) errores.push(`${s.slug}: el slug está repetido`);
    slugs.add(s.slug);

    if (codUnic.has(s.codigo))
      errores.push(`${s.slug}: el código ${s.codigo} está repetido`);
    codUnic.add(s.codigo);

    //const esperado = s.bloque === "activa" ? "TA" : "TP";
    if (s.bloque === "activa" && !s.codigo.startsWith("TA")) {
      errores.push(
        `${s.slug}: el código ${s.codigo} no coincide con el bloque ${s.bloque}`,
      );
    }

    if (s.bloque === "proactiva" && !s.codigo.startsWith("TP")) {
      errores.push(
        `${s.slug}: el código ${s.codigo} no coincide con el bloque ${s.bloque}`,
      );
    }

    if (s.padre) {
      const padre = lista.find((otra) => otra.slug === s.padre);
      if (!padre) errores.push(`${s.slug}: el padre '${s.padre}' no existe`);
    }
  }

  return errores;
}

/** Busca una sección por slug. */
export function seccionPorSlug(slug: string): Seccion | undefined {
  return secciones.find((seccion) => seccion.slug === slug);
}

export function bloqueDe(seccion: Seccion): Bloque {
  return bloques.find((bloque) => bloque.id === seccion.bloque)!;
}

/** Subsecciones de una sección, en el orden de `secciones`. */
export function hijasDe(seccion: Seccion): Seccion[] {
  return secciones.filter((otra) => otra.padre === seccion.slug);
}

/**
 * Los bloques con sus secciones de primer nivel. Las subsecciones se obtienen
 * con `hijasDe`, para que menú y tarjetas las muestren debajo de su madre.
 */
export function seccionesPorBloque() {
  return bloques.map((bloque) => ({
    bloque,
    secciones: secciones.filter(
      (seccion) => seccion.bloque === bloque.id && !seccion.padre,
    ),
  }));
}

/**
 * Camino desde la home hasta la sección, para las migas de pan:
 * Inicio › Transparencia Activa › Misión y servicios › Servicios.
 */
export function caminoHasta(
  seccion: Seccion,
): Array<{ titulo: string; href: string }> {
  const bloque = bloqueDe(seccion);
  const madre = seccion.padre ? seccionPorSlug(seccion.padre) : undefined;
  return [
    { titulo: "Inicio", href: "/" },
    { titulo: bloque.titulo, href: `/${bloque.slug}/` },
    ...(madre ? [{ titulo: madre.titulo, href: `/${madre.slug}/` }] : []),
  ];
}
