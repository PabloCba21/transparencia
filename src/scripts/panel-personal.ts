/**
 * Interacción del panel de personal (PanelPersonal.astro).
 * Los datos ya vienen calculados del build: acá solo se filtra, ordena y dibuja.
 * Adaptado del panel del área (Paneles unlar/personal/panel_personal_UNLaR.html).
 */
import type { Grupo } from '../lib/personal';

type Medida = 'personas' | 'registros';

const TODOS = 'Todos';
const VISIBLES = 10; // grupos que se muestran antes de "Ver todos"
const numero = new Intl.NumberFormat('es-AR');
const comparar = new Intl.Collator('es-AR', { numeric: true }).compare;

export function iniciarPanelPersonal(): void {
	const panel = document.querySelector<HTMLElement>('[data-panel-personal]');
	const json = panel?.querySelector('[data-pp-datos]')?.textContent;
	if (!panel || !json) return;

	const grupos: Grupo[] = JSON.parse(json);
	const $ = <T extends HTMLElement>(nombre: string) => panel.querySelector<T>(`[data-pp-${nombre}]`)!;

	const medida = $<HTMLSelectElement>('medida');
	const escalafon = $<HTMLSelectElement>('escalafon');
	const desglose = $<HTMLSelectElement>('desglose');
	const ampliar = $<HTMLButtonElement>('ampliar');

	const totales = [...escalafon.options].map(
		(o) => grupos.find((g) => g.escalafon === o.value && g.desglose === 'Total')!,
	);
	let ampliado = false;
	let visibles: Grupo[] = [];

	const nombreEscalafon = (e: string) => (e === TODOS ? 'Todos los escalafones' : e);
	const nombreMedida = () => (medida.value === 'personas' ? 'personas' : 'registros');

	/** Lista de barras horizontales. Las del escalafón son botones que filtran */
	function dibujarBarras(destino: HTMLElement, filas: Grupo[], etiqueta: (g: Grupo) => string, filtran = false) {
		const m = medida.value as Medida;
		const maximo = Math.max(1, ...filas.map((g) => g[m]));
		destino.replaceChildren(
			...filas.map((g) => {
				const li = document.createElement('li');
				const contenido = document.createElement(filtran ? 'button' : 'div');
				if (contenido instanceof HTMLButtonElement) {
					contenido.type = 'button';
					contenido.className = 'panel-datos__selector';
					contenido.setAttribute('aria-pressed', String(escalafon.value === g.escalafon));
					contenido.addEventListener('click', () => {
						escalafon.value = g.escalafon;
						ampliado = false;
						dibujar();
						destino.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
					});
				}
				const fila = document.createElement('div');
				fila.className = 'panel-datos__barra-texto';
				const nombre = document.createElement('span');
				nombre.textContent = etiqueta(g);
				const valor = document.createElement('strong');
				valor.textContent = numero.format(g[m]);
				fila.append(nombre, valor);

				// La barra es decorativa: el número ya está escrito al lado
				const pista = document.createElement('div');
				pista.className = 'panel-datos__pista';
				pista.setAttribute('aria-hidden', 'true');
				const relleno = document.createElement('div');
				relleno.className = 'panel-datos__relleno';
				relleno.style.width = `${(g[m] / maximo) * 100}%`;
				pista.append(relleno);

				contenido.append(fila, pista);
				li.append(contenido);
				return li;
			}),
		);
	}

	function dibujar() {
		const m = medida.value as Medida;
		const total = totales.find((t) => t.escalafon === escalafon.value)!;
		visibles = grupos
			.filter((g) => g.escalafon === escalafon.value && g.desglose === desglose.value)
			.sort((a, b) => b[m] - a[m] || comparar(a.grupo, b.grupo));

		$('distribucion-titulo').textContent = `Distribución por ${desglose.value.toLocaleLowerCase('es-AR')}`;
		$('distribucion-detalle').textContent =
			`${nombreEscalafon(escalafon.value)} · ${numero.format(total[m])} ${nombreMedida()}`;
		$('escalafones-detalle').textContent = 'Elegí un escalafón para filtrar la distribución.';

		dibujarBarras($('distribucion'), ampliado ? visibles : visibles.slice(0, VISIBLES), (g) => g.grupo);
		dibujarBarras($('escalafones'), totales, (g) => nombreEscalafon(g.escalafon), true);

		ampliar.hidden = visibles.length <= VISIBLES;
		ampliar.textContent = ampliado ? `Ver los ${VISIBLES} primeros` : `Ver los ${visibles.length} grupos`;
		ampliar.setAttribute('aria-expanded', String(ampliado));

		$('metodo').textContent =
			(m === 'personas'
				? 'Cada persona se cuenta una vez dentro de cada grupo. Como una misma persona puede tener cargos en distintas sedes, dependencias o categorías, la suma de los grupos puede superar el total.'
				: 'Cada registro es un cargo del listado: una persona con dos cargos suma dos registros.') +
			(desglose.value === 'Dedicación' ? ' Los valores numéricos de dedicación se muestran tal como figuran en el listado.' : '');

		$('col-grupo').textContent = desglose.value;
		$('col-valor').textContent = m === 'personas' ? 'Personas' : 'Registros';
		$('filas').replaceChildren(
			...visibles.map((g) => {
				const tr = document.createElement('tr');
				const th = document.createElement('th');
				th.scope = 'row';
				th.textContent = g.grupo;
				const td = document.createElement('td');
				td.className = 'numero';
				td.textContent = numero.format(g[m]);
				tr.append(th, td);
				return tr;
			}),
		);
	}

	function restablecer() {
		medida.value = 'personas';
		escalafon.value = TODOS;
		desglose.value = 'Sede';
		ampliado = false;
		dibujar();
	}

	/** CSV del desglose que se está viendo (separador `;` y BOM: Excel lo abre bien) */
	function descargar() {
		const m = medida.value as Medida;
		// Un valor que empieza con = + - @ Excel lo ejecutaría como fórmula
		const celda = (v: string | number) => {
			let t = String(v);
			if (/^[=+@-]/.test(t)) t = `'${t}`;
			return `"${t.replaceAll('"', '""')}"`;
		};
		const filas = [
			['Escalafón', 'Desglose', 'Grupo', m === 'personas' ? 'Personas' : 'Registros'],
			...visibles.map((g) => [g.escalafon, g.desglose, g.grupo, g[m]]),
		];
		const texto = String.fromCharCode(0xfeff) /* BOM: Excel detecta UTF-8 */ + filas.map((f) => f.map(celda).join(';')).join('\r\n');
		const url = URL.createObjectURL(new Blob([texto], { type: 'text/csv;charset=utf-8' }));
		const enlace = document.createElement('a');
		enlace.href = url;
		enlace.download = 'UNLaR_personal_desglose.csv';
		enlace.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}

	panel.querySelector('form')!.addEventListener('submit', (e) => e.preventDefault());
	for (const control of [medida, escalafon, desglose]) {
		control.addEventListener('change', () => {
			ampliado = false;
			dibujar();
		});
	}
	$('restablecer').addEventListener('click', restablecer);
	ampliar.addEventListener('click', () => {
		ampliado = !ampliado;
		dibujar();
	});
	$('descargar').addEventListener('click', descargar);

	restablecer();
	panel.hidden = false;
}
