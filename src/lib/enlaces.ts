/**
 * Qué links se abren en una pestaña nueva.
 *
 * Decisión del proyecto (10/12/2026, reemplaza la del 24/11/2026):
 *   - "contenido": TODO link dentro del contenido de una página (texto, tablas,
 *     botones, listas de documentos) se abre en una pestaña nueva.
 *   - "navegacion": el menú, las migas, el logo y los resultados del buscador
 *     siguen en la misma pestaña, salvo PDFs y sitios externos, para no romper
 *     el botón "Atrás" al recorrer el portal.
 *
 * Sin dependencias de Astro: lo usan los componentes (en el build) y el
 * buscador (en el navegador, src/scripts/buscador.ts).
 */

/** Página con la leyenda "Información en proceso de preparación" (src/pages/en-preparacion.astro) */
export const EN_PREPARACION = "/en-preparacion/";

/** Dónde está el link: decide qué regla se aplica (ver arriba) */
export type Ambito = "contenido" | "navegacion";

/** Dominio del portal: todo lo que no esté acá se considera externo */
export const DOMINIO_PORTAL = "transparencia.unlar.edu.ar";

/**
 * Texto que se agrega dentro del link, solo para lectores de pantalla, cuando se
 * abre en otra pestaña. WCAG técnica G201: avisar antes de cambiar de contexto.
 */
export const AVISO_PESTANA_NUEVA = "(se abre en una pestaña nueva)";

/**
 * Atributos para un link que se abre en otra pestaña.
 * `noopener`: la página nueva no puede tocar esta vía window.opener.
 * `noreferrer`: no le avisa al otro sitio desde qué página se llegó.
 */
export const ATRIBUTOS_PESTANA_NUEVA = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;

/**
 * ¿Este href se abre en una pestaña nueva?
 *
 * Ejemplos de lo que llega: "/presupuesto/", "/documentos/presupuesto/2026/x.pdf",
 * "#contenido", "mailto:mesa@unlar.edu.ar", "https://www.unlar.edu.ar/",
 * "https://transparencia.unlar.edu.ar/buscar/".
 */
export function abreEnPestanaNueva(href: string, ambito: Ambito = "contenido"): boolean {
  // "#tabla": salto dentro de la misma página, nunca otra pestaña
  if (href.startsWith("#")) return false;

  // `const` = variable `final` de Java. El tipo (URL) lo infiere TS solo.
  // La base hace que "/presupuesto/" se lea como https://transparencia.unlar.edu.ar/presupuesto/
  const url = new URL(href, `https://${DOMINIO_PORTAL}`);

  // mailto:, tel:, etc. no son páginas: nunca abren pestaña
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;

  if (ambito === "contenido") return true;

  const esPdf = url.pathname.toLowerCase().endsWith(".pdf");
  const esExterno = url.hostname.toLowerCase() !== DOMINIO_PORTAL;

  return esPdf || esExterno;
}
