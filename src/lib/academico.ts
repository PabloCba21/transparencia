/**
 * Serie histórica de estudiantes para el panel de TP.02 (PanelAcademico.astro).
 *
 * Se calcula en el build desde el dataset de datos abiertos de TA.18
 * (una fila por año, sede, departamento y título). Así el panel y el archivo
 * descargable salen del mismo dato y no se pueden contradecir.
 *
 * Por año se suman los 7 indicadores en cuatro ámbitos: toda la Universidad,
 * cada sede o delegación, cada departamento y cada carrera (título).
 *
 * Verificado contra el panel que armó el área (datos_unlar.csv): coinciden los
 * totales por institución, sede, departamento y carrera de 2015 a 2025. Única
 * diferencia: el dataset no trae el código del plan de estudios, así que los
 * títulos con dos planes (3 casos) se muestran sumados.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { leerCsv } from './csv';

export const INDICADORES = [
	'Estudiantes',
	'Nuevos Inscriptos Totales',
	'Nuevos Inscriptos por Primera Vez',
	'Nuevos Inscriptos por Equivalencia',
	'Reinscriptos',
	'Egresados',
	'Estudiantes de Ingreso',
] as const;

export const AMBITOS = ['Institución', 'Sede/Delegación', 'Departamento', 'Carrera'] as const;
export type Ambito = (typeof AMBITOS)[number];

export const UNIVERSIDAD = 'Universidad Nacional de La Rioja';

export interface Registro {
	anio: number;
	ambito: Ambito;
	unidad: string;
	/** Un valor por indicador, en el orden de INDICADORES */
	valores: number[];
}

/** El dataset trae miles con punto ("1.733"): se quitan antes de convertir */
function entero(valor: string, fila: number): number {
	const limpio = valor.trim().replaceAll('.', '');
	if (limpio === '') return 0;
	if (!/^\d+$/.test(limpio)) throw new Error(`Valor no numérico "${valor}" en la fila ${fila}`);
	return Number(limpio);
}

export async function serieAcademica(rutaPublica: string): Promise<Registro[]> {
	const archivo = path.join(process.cwd(), 'public', rutaPublica);
	const [encabezado, ...filas] = leerCsv(await readFile(archivo, 'utf-8'));
	const columnas = encabezado.map((c) => c.trim());

	const indice = (nombre: string) => {
		const i = columnas.indexOf(nombre);
		if (i === -1) throw new Error(`${rutaPublica}: falta la columna "${nombre}"`);
		return i;
	};
	const iAnio = indice('Año');
	const iSede = indice('Sede/Delegación');
	const iDepartamento = indice('Departamento Académico');
	const iTitulo = indice('Título');
	const iIndicadores = INDICADORES.map(indice);

	const acumulado = new Map<string, Registro>();
	const sumar = (anio: number, ambito: Ambito, unidad: string, valores: number[]) => {
		const clave = `${anio}|${ambito}|${unidad}`;
		const actual = acumulado.get(clave) ?? { anio, ambito, unidad, valores: INDICADORES.map(() => 0) };
		valores.forEach((v, i) => (actual.valores[i] += v));
		acumulado.set(clave, actual);
	};

	filas.forEach((fila, n) => {
		const anio = entero(fila[iAnio] ?? '', n + 2);
		const valores = iIndicadores.map((i) => entero(fila[i] ?? '', n + 2));
		sumar(anio, 'Institución', UNIVERSIDAD, valores);
		sumar(anio, 'Sede/Delegación', fila[iSede].trim(), valores);
		sumar(anio, 'Departamento', fila[iDepartamento].trim(), valores);
		sumar(anio, 'Carrera', fila[iTitulo].trim(), valores);
	});

	return [...acumulado.values()];
}
