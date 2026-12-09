/**
 * Interacción del panel académico (PanelAcademico.astro).
 * Los datos ya vienen sumados del build: acá se filtra, se dibuja el gráfico
 * de línea (canvas) y las barras por año.
 * Adaptado del panel del área (Paneles unlar/academico/panel_evolucion_UNLaR.html).
 */
import type { Registro } from '../lib/academico';

const INDICADORES = [
	'Estudiantes',
	'Nuevos Inscriptos Totales',
	'Nuevos Inscriptos por Primera Vez',
	'Nuevos Inscriptos por Equivalencia',
	'Reinscriptos',
	'Egresados',
	'Estudiantes de Ingreso',
];
const DISTRIBUCION: Record<string, string> = {
	'Sede/Delegación': 'Por sede o delegación',
	Departamento: 'Por departamento',
	Carrera: 'Por carrera',
};
const BARRAS_VISIBLES = 6;

const numero = new Intl.NumberFormat('es-AR');
const porcentaje = new Intl.NumberFormat('es-AR', { style: 'percent', maximumFractionDigits: 1, signDisplay: 'exceptZero' });
const comparar = new Intl.Collator('es-AR').compare;

interface Punto {
	anio: number;
	valor: number | null;
	variacion: number | null;
	x?: number;
	y?: number | null;
}

/** Paso "redondo" para las líneas guía del eje vertical (1, 2, 2.5, 5 o 10 × 10^n) */
function pasoRedondo(maximo: number): number {
	const aprox = maximo / 4;
	const potencia = 10 ** Math.floor(Math.log10(aprox));
	return Math.max(1, ([1, 2, 2.5, 5, 10].find((v) => v * potencia >= aprox) ?? 10) * potencia);
}

export function iniciarPanelAcademico(): void {
	const panel = document.querySelector<HTMLElement>('[data-panel-academico]');
	const json = panel?.querySelector('[data-pa-datos]')?.textContent;
	if (!panel || !json) return;

	const registros: Registro[] = JSON.parse(json);
	const $ = <T extends HTMLElement>(nombre: string) => panel.querySelector<T>(`[data-pa-${nombre}]`)!;

	const indicador = $<HTMLSelectElement>('indicador');
	const ambito = $<HTMLSelectElement>('ambito');
	const unidad = $<HTMLSelectElement>('unidad');
	const desde = $<HTMLSelectElement>('desde');
	const hasta = $<HTMLSelectElement>('hasta');
	const anio = $<HTMLSelectElement>('anio');
	const lienzo = $<HTMLCanvasElement>('grafico');
	const globo = $('globo');

	const anios = [...desde.options].map((o) => Number(o.value));
	let serie: Punto[] = [];
	let puntos: Punto[] = [];
	let anioActivo = anios[anios.length - 1];

	const opciones = (campo: HTMLSelectElement, valores: string[], elegido: string) => {
		campo.replaceChildren(...valores.map((v) => new Option(v, v)));
		campo.value = elegido;
		if (campo.selectedIndex < 0) campo.selectedIndex = 0;
	};

	function cargarUnidades() {
		const nombres = [...new Set(registros.filter((r) => r.ambito === ambito.value).map((r) => r.unidad))].sort(comparar);
		opciones(unidad, nombres, unidad.value);
		unidad.disabled = nombres.length <= 1;
		$('unidad-etiqueta').textContent = ambito.value === 'Carrera' ? 'Carrera' : 'Unidad académica';
	}

	function dibujarTabla() {
		$('col-indicador').textContent = INDICADORES[Number(indicador.value)];
		$('filas').replaceChildren(
			...serie.map((p) => {
				const tr = document.createElement('tr');
				const th = document.createElement('th');
				th.scope = 'row';
				th.textContent = String(p.anio);
				const valor = document.createElement('td');
				valor.className = 'numero';
				valor.textContent = p.valor === null ? '—' : numero.format(p.valor);
				const variacion = document.createElement('td');
				variacion.className = 'numero';
				variacion.textContent = p.variacion === null ? '—' : porcentaje.format(p.variacion);
				tr.append(th, valor, variacion);
				return tr;
			}),
		);
	}

	function dibujarDistribucion() {
		const i = Number(indicador.value);
		const agrupacion = ambito.value === 'Institución' ? 'Sede/Delegación' : ambito.value;
		const ranking = registros
			.filter((r) => r.anio === anioActivo && r.ambito === agrupacion)
			.map((r) => ({ nombre: r.unidad, valor: r.valores[i] }))
			.sort((a, b) => b.valor - a.valor || comparar(a.nombre, b.nombre));
		const visibles = ranking.slice(0, BARRAS_VISIBLES);
		const maximo = visibles[0]?.valor || 1;

		$('distribucion-detalle').textContent = `${DISTRIBUCION[agrupacion]} · ${anioActivo}`;
		$('vacio').hidden = visibles.length > 0;
		$('mas').hidden = ranking.length <= visibles.length;
		$('mas').textContent = `Se muestran los ${visibles.length} mayores valores de ${ranking.length}.`;
		$('barras').replaceChildren(
			...visibles.map(({ nombre, valor }) => {
				const li = document.createElement('li');
				const texto = document.createElement('div');
				texto.className = 'panel-datos__barra-texto';
				const n = document.createElement('span');
				n.textContent = nombre;
				const v = document.createElement('strong');
				v.textContent = numero.format(valor);
				texto.append(n, v);
				const pista = document.createElement('div');
				pista.className = 'panel-datos__pista';
				pista.setAttribute('aria-hidden', 'true');
				const relleno = document.createElement('div');
				relleno.className = 'panel-datos__relleno';
				relleno.style.width = `${(100 * valor) / maximo}%`;
				pista.append(relleno);
				li.append(texto, pista);
				return li;
			}),
		);
	}

	/** Gráfico de línea en canvas. Los colores salen de las variables CSS del portal */
	function dibujarGrafico() {
		const { width: w, height: h } = lienzo.getBoundingClientRect();
		if (!w || !h) return;
		const dpr = window.devicePixelRatio || 1;
		lienzo.width = Math.round(w * dpr);
		lienzo.height = Math.round(h * dpr);
		const ctx = lienzo.getContext('2d');
		if (!ctx) return;

		const estilo = getComputedStyle(lienzo);
		const color = (variable: string) => estilo.getPropertyValue(variable).trim();
		const fuente = estilo.fontFamily;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

		const conValor = serie.filter((p) => p.valor !== null);
		if (!conValor.length) {
			puntos = [];
			ctx.fillStyle = color('--texto-suave');
			ctx.font = `14px ${fuente}`;
			ctx.textAlign = 'center';
			ctx.fillText('Sin registros para los filtros elegidos.', w / 2, h / 2, Math.max(10, w - 12));
			return;
		}

		const mayor = Math.max(1, ...conValor.map((p) => p.valor!));
		const paso = pasoRedondo(mayor);
		const tope = Math.max(paso, Math.ceil(mayor / paso) * paso);
		const izquierda = Math.max(37, numero.format(tope).length * 7 + 7);
		const derecha = w - 18;
		const arriba = 13;
		const abajo = h - 29;
		const xDe = (i: number) =>
			serie.length === 1 ? (izquierda + derecha) / 2 : izquierda + (i * (derecha - izquierda)) / (serie.length - 1);
		const yDe = (v: number) => abajo - (v / tope) * (abajo - arriba);

		// Líneas guía y valores del eje vertical
		ctx.font = `11px ${fuente}`;
		ctx.textBaseline = 'middle';
		ctx.textAlign = 'right';
		for (let marca = 0; marca <= tope; marca += paso) {
			const y = yDe(marca);
			ctx.strokeStyle = color('--borde-suave');
			ctx.lineWidth = 1;
			ctx.beginPath();
			ctx.moveTo(izquierda, y);
			ctx.lineTo(derecha, y);
			ctx.stroke();
			ctx.fillStyle = color('--texto-suave');
			ctx.fillText(numero.format(marca), izquierda - 6, y);
		}

		puntos = serie.map((p, i) => ({ ...p, x: xDe(i), y: p.valor === null ? null : yDe(p.valor) }));

		// Franja del año elegido
		const elegido = puntos.find((p) => p.anio === anioActivo);
		if (elegido) {
			ctx.fillStyle = color('--fondo-alterno');
			ctx.fillRect(elegido.x! - 7, arriba, 14, abajo - arriba);
		}

		// Años del eje horizontal (se saltean si no entran) y línea
		const cada = Math.max(1, Math.ceil(serie.length / Math.max(2, Math.floor((derecha - izquierda) / 46))));
		ctx.textAlign = 'center';
		ctx.strokeStyle = color('--azul');
		ctx.lineWidth = 2.5;
		puntos.forEach((p, i) => {
			if ((i % cada === 0 && i < puntos.length - cada + 1) || i === puntos.length - 1) {
				ctx.fillStyle = color('--texto-suave');
				ctx.fillText(String(p.anio), p.x!, h - 10);
			}
			const anterior = puntos[i - 1];
			if (anterior?.y == null || p.y == null) return;
			ctx.beginPath();
			ctx.moveTo(anterior.x!, anterior.y);
			ctx.lineTo(p.x!, p.y);
			ctx.stroke();
		});

		// Puntos (el del año elegido, más grande)
		for (const p of puntos.filter((q) => q.y != null)) {
			ctx.beginPath();
			ctx.arc(p.x!, p.y!, p.anio === anioActivo ? 5.4 : 3.6, 0, 2 * Math.PI);
			ctx.fillStyle = color('--azul');
			ctx.fill();
		}
	}

	function actualizar({ ultimoAnio = false } = {}) {
		const i = Number(indicador.value);
		const valores = new Map(
			registros.filter((r) => r.ambito === ambito.value && r.unidad === unidad.value).map((r) => [r.anio, r.valores[i]]),
		);
		serie = anios
			.filter((a) => a >= Number(desde.value) && a <= Number(hasta.value))
			.map((a) => {
				const valor = valores.get(a) ?? null;
				const previo = valores.get(a - 1);
				return { anio: a, valor, variacion: valor !== null && previo ? valor / previo - 1 : null };
			});
		if (ultimoAnio || !serie.some((p) => p.anio === anioActivo)) {
			anioActivo = [...serie].reverse().find((p) => p.valor !== null)?.anio ?? serie[serie.length - 1].anio;
		}
		opciones(anio, serie.map((p) => String(p.anio)), String(anioActivo));
		$('serie-detalle').textContent =
			`${INDICADORES[i]} · ${unidad.value} · ${serie[0].anio}–${serie[serie.length - 1].anio}`;
		globo.hidden = true;
		dibujarTabla();
		dibujarDistribucion();
		dibujarGrafico();
	}

	function elegirAnio(nuevo: number) {
		anioActivo = nuevo;
		anio.value = String(nuevo);
		dibujarDistribucion();
		dibujarGrafico();
	}

	function masCercano(evento: PointerEvent | MouseEvent): Punto | undefined {
		const x = evento.clientX - lienzo.getBoundingClientRect().left;
		return puntos.reduce<Punto | undefined>(
			(mejor, p) => (!mejor || Math.abs(p.x! - x) < Math.abs(mejor.x! - x) ? p : mejor),
			undefined,
		);
	}

	function restablecer() {
		indicador.value = '0';
		ambito.value = 'Institución';
		cargarUnidades();
		desde.value = String(anios[0]);
		hasta.value = String(anios[anios.length - 1]);
		actualizar({ ultimoAnio: true });
	}

	/** CSV de la serie que se está viendo (separador `;` y BOM: Excel lo abre bien) */
	function descargar() {
		const celda = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`;
		const filas = [
			['Año', 'Indicador', 'Ámbito', 'Unidad', 'Valor', 'Variación interanual'],
			...serie.map((p) => [
				p.anio,
				INDICADORES[Number(indicador.value)],
				ambito.value,
				unidad.value,
				p.valor ?? '',
				p.variacion === null ? '' : porcentaje.format(p.variacion),
			]),
		];
		const texto = String.fromCharCode(0xfeff) + filas.map((f) => f.map(celda).join(';')).join('\r\n');
		const url = URL.createObjectURL(new Blob([texto], { type: 'text/csv;charset=utf-8' }));
		const enlace = document.createElement('a');
		enlace.href = url;
		enlace.download = 'UNLaR_serie_academica.csv';
		enlace.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}

	panel.querySelector('form')!.addEventListener('submit', (e) => e.preventDefault());
	$('restablecer').addEventListener('click', restablecer);
	$('descargar').addEventListener('click', descargar);
	ambito.addEventListener('change', () => {
		cargarUnidades();
		actualizar({ ultimoAnio: true });
	});
	unidad.addEventListener('change', () => actualizar({ ultimoAnio: true }));
	indicador.addEventListener('change', () => actualizar());
	desde.addEventListener('change', () => {
		if (Number(desde.value) > Number(hasta.value)) hasta.value = desde.value;
		actualizar();
	});
	hasta.addEventListener('change', () => {
		if (Number(hasta.value) < Number(desde.value)) desde.value = hasta.value;
		actualizar();
	});
	anio.addEventListener('change', () => elegirAnio(Number(anio.value)));

	// Globo con el valor al pasar el mouse; clic elige el año
	lienzo.addEventListener('pointermove', (evento) => {
		const p = masCercano(evento);
		if (!p) return;
		globo.textContent = `${p.anio} · ${p.valor === null ? 'Sin registro' : numero.format(p.valor)}`;
		globo.hidden = false;
		globo.style.left = `${Math.max(0, Math.min(p.x! + 9, lienzo.clientWidth - globo.offsetWidth))}px`;
		globo.style.top = `${Math.max(0, (p.y ?? 12) - 31)}px`;
	});
	lienzo.addEventListener('pointerleave', () => (globo.hidden = true));
	lienzo.addEventListener('click', (evento) => {
		const p = masCercano(evento);
		if (p) elegirAnio(p.anio);
	});
	// Teclado: flechas izquierda y derecha recorren los años (WCAG 2.1.1)
	lienzo.addEventListener('keydown', (evento) => {
		if (evento.key !== 'ArrowLeft' && evento.key !== 'ArrowRight') return;
		const actual = serie.findIndex((p) => p.anio === anioActivo);
		const siguiente = serie[actual + (evento.key === 'ArrowLeft' ? -1 : 1)];
		if (siguiente) elegirAnio(siguiente.anio);
		evento.preventDefault();
	});
	new ResizeObserver(() => {
		if (serie.length) dibujarGrafico();
	}).observe(lienzo.parentElement!);

	panel.hidden = false;
	restablecer();
}
