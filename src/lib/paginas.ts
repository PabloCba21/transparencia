/**
 * Texto propio de cada sección (src/content/paginas/<slug>.mdx).
 * Una sección puede tener texto, documentos (YAML), las dos cosas o ninguna.
 */
import { getCollection, render } from 'astro:content';
import { bloques, secciones } from '../data/secciones';

/**
 * Página de una sección, o `undefined` si todavía no tiene texto propio.
 * No usa getEntry porque ese avisa con un WARN cada vez que falta una entrada,
 * y acá que falte es un caso normal (la sección muestra "En proceso").
 */
export async function paginaDe(slug: string) {
	return (await getCollection('paginas')).find((pagina) => pagina.id === slug);
}

/** Lo que necesita la plantilla para mostrar la página: el componente y la fecha. */
export async function renderizarPagina(slug: string) {
	const entrada = await paginaDe(slug);
	if (!entrada) return undefined;
	const { Content } = await render(entrada);
	return { Content, actualizado: entrada.data.actualizado };
}

/** Falla el build si hay un .mdx que no corresponde a ninguna sección ni bloque. */
export async function validarPaginas(): Promise<void> {
	const validos = new Set([...secciones.map((s) => s.slug), ...bloques.map((b) => b.slug)]);
	const sobrantes = (await getCollection('paginas')).map((p) => p.id).filter((id) => !validos.has(id));
	if (sobrantes.length > 0) {
		throw new Error(
			`Estas páginas no corresponden a ninguna sección: ${sobrantes.map((id) => `src/content/paginas/${id}.mdx`).join(', ')}`,
		);
	}
}
