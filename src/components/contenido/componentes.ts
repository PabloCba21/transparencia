/**
 * Componentes disponibles dentro de los .mdx de src/content/paginas/.
 * Se pasan al renderizar, así el equipo no tiene que escribir `import` en cada página.
 *
 * `a: Enlace`: todo link escrito en Markdown ([texto](url)) pasa por Enlace, que
 * aplica la regla del proyecto: PDFs y sitios externos en pestaña nueva, con aviso.
 */
import Enlace from '../Enlace.astro';
import Alerta from './Alerta.astro';
import Autoridades from './Autoridades.astro';
import Boton from './Boton.astro';
import DeclaracionesJuradas from './DeclaracionesJuradas.astro';
import Descarga from './Descarga.astro';
import Desplegable from './Desplegable.astro';
import EnProceso from './EnProceso.astro';
import ImagenAmpliable from './ImagenAmpliable.astro';
import PanelAcademico from './PanelAcademico.astro';
import PanelPersonal from './PanelPersonal.astro';

export const componentesDeContenido = {
	a: Enlace,
	Alerta,
	Autoridades,
	Boton,
	DeclaracionesJuradas,
	Descarga,
	Desplegable,
	EnProceso,
	ImagenAmpliable,
	PanelAcademico,
	PanelPersonal,
};
