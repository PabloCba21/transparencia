/**
 * Lector de CSV compartido por los paneles (personal, académico).
 * Acepta separador `;` (Excel en español) o `,`, campos entre comillas y BOM.
 * Descarta las filas vacías.
 */
/** Marca invisible que Excel agrega al principio de los CSV en UTF-8 */
export const BOM = String.fromCharCode(0xfeff);

export function leerCsv(texto: string): string[][] {
	const limpio = texto.startsWith(BOM) ? texto.slice(1) : texto;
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
