/**
 * Resumen del listado de personal para el panel de TA.05 (PanelPersonal.astro).
 *
 * Se calcula en el build a partir del mismo CSV que se publica para descargar:
 * cuando el equipo reemplaza el listado, el panel se actualiza solo y los números
 * del panel y los del archivo no se pueden contradecir.
 *
 * Por cada escalafón (y "Todos") y cada desglose (sede, dependencia, ...) cuenta:
 *   - Personas: DNI distintos (una persona con dos cargos cuenta una vez por grupo);
 *   - Registros: filas del listado (cada cargo es una fila).
 *
 * Verificado contra el resumen que armó el área (datos_personal.csv, 249 grupos):
 * da exactamente lo mismo.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const DESGLOSES = ['Sede', 'Dependencia', 'Modalidad de contratación', 'Categoría', 'Dedicación'] as const;
export const TODOS = 'Todos';

export interface Grupo {
	escalafon: string;
	/** Un desglose de DESGLOSES, o "Total" para el total del escalafón */
	desglose: string;
	grupo: string;
	personas: number;
	registros: number;
}

/** CSV con separador `;` o `,` y campos entre comillas (formato de Excel) */
function leerCsv(texto: string): string[][] {
	const limpio = texto.replace(/^﻿/, '');
	const separador = limpio.split(/\r?\n/, 1)[0].includes(';') ? ';' : ',';
	const filas: string[][] = [];
	let fila: string[] = [];
	let celda = '';
	let entreComillas = false;
	for (let i = 0; i < limpio.length; i++) {
		const c = limpio[i];
		if (c === '"') {
			if (entreComillas && limpio[i + 1] === '"') {
				celda += '"';
				i++;
			} else entreComillas = !entreComillas;
		} else if (!entreComillas && (c === separador || c === '\n' || c === '\r')) {
			fila.push(celda);
			celda = '';
			if (c === separador) continue;
			if (c === '\r' && limpio[i + 1] === '\n') i++;
			if (fila.some((v) => v.trim())) filas.push(fila);
			fila = [];
		} else celda += c;
	}
	if (fila.length || celda) {
		fila.push(celda);
		if (fila.some((v) => v.trim())) filas.push(fila);
	}
	return filas;
}

/** El listado mezcla "Tiempo Completo" y "Tiempo completo": se unifican */
function normalizar(desglose: string, valor: string): string {
	const v = valor.trim();
	return desglose === 'Dedicación' ? v.charAt(0).toUpperCase() + v.slice(1).toLowerCase() : v;
}

/**
 * Lee el CSV publicado (ruta pública, p. ej. /documentos/.../listado-de-personal.csv)
 * y devuelve los grupos. Falla el build si faltan columnas: mejor enterarse al
 * publicar que mostrar un panel vacío.
 */
export async function resumirListado(rutaPublica: string): Promise<Grupo[]> {
	const archivo = path.join(process.cwd(), 'public', rutaPublica);
	const [encabezado, ...filas] = leerCsv(await readFile(archivo, 'utf-8'));
	const columnas = encabezado.map((c) => c.trim());

	const indice = (nombre: string) => {
		const i = columnas.indexOf(nombre);
		if (i === -1) throw new Error(`${rutaPublica}: falta la columna "${nombre}"`);
		return i;
	};
	const iDni = indice('DNI');
	const iEscalafon = indice('Tipo de escalafón');
	const iDesgloses = DESGLOSES.map((d) => [d, indice(d)] as const);

	// clave "escalafón|desglose|grupo" -> DNIs y cantidad de filas
	const acumulado = new Map<string, { dnis: Set<string>; registros: number }>();
	const sumar = (escalafon: string, desglose: string, grupo: string, dni: string) => {
		const clave = [escalafon, desglose, grupo].join('|');
		const actual = acumulado.get(clave) ?? { dnis: new Set<string>(), registros: 0 };
		actual.dnis.add(dni);
		actual.registros++;
		acumulado.set(clave, actual);
	};

	for (const fila of filas) {
		const dni = fila[iDni]?.trim() ?? '';
		const escalafon = fila[iEscalafon]?.trim() ?? '';
		for (const e of [TODOS, escalafon]) {
			sumar(e, 'Total', 'Institución', dni);
			for (const [desglose, i] of iDesgloses) sumar(e, desglose, normalizar(desglose, fila[i] ?? ''), dni);
		}
	}

	return [...acumulado].map(([clave, { dnis, registros }]) => {
		const [escalafon, desglose, grupo] = clave.split('|');
		return { escalafon, desglose, grupo, personas: dnis.size, registros };
	});
}
