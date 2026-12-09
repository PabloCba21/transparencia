/**
 * "Guardar como" para los links de <Descarga>.
 *
 * Chrome y Edge tienen `showSaveFilePicker` (File System Access API): abre el
 * diálogo del sistema para elegir carpeta y nombre. Los demás navegadores no lo
 * tienen: ahí no se intercepta el clic y actúa el atributo `download` del link.
 */

// La API todavía no está en los tipos estándar de TypeScript: se declara lo que se usa
declare global {
	interface Window {
		showSaveFilePicker?: (opciones?: { suggestedName?: string }) => Promise<FileSystemFileHandle>;
	}
}

/** Descarga común (la del atributo `download`), sin diálogo */
function descargaComun(enlace: HTMLAnchorElement): void {
	const temporal = document.createElement('a');
	temporal.href = enlace.href;
	temporal.download = enlace.download;
	temporal.click();
}

async function guardarComo(enlace: HTMLAnchorElement): Promise<void> {
	try {
		// Primero el diálogo: el navegador solo lo permite como respuesta directa a un
		// clic. Si antes se espera la descarga (fetch), ese permiso se pierde.
		const archivo = await window.showSaveFilePicker!({ suggestedName: enlace.download });

		const respuesta = await fetch(enlace.href);
		if (!respuesta.ok || !respuesta.body) {
			throw new Error(`No se pudo descargar ${enlace.href} (HTTP ${respuesta.status})`);
		}

		// pipeTo copia el archivo por partes y cierra el destino al terminar
		await respuesta.body.pipeTo(await archivo.createWritable());
	} catch (error) {
		// Cancelar el diálogo es una decisión del usuario, no un error: no se hace nada
		if (error instanceof DOMException && error.name === 'AbortError') return;

		// Falla real (red, archivo inexistente, carpeta sin permiso): queda el rastro
		// técnico en la consola y el plan B es la descarga común, para que el
		// ciudadano igual se lleve el archivo.
		console.error('No se pudo guardar con el diálogo; se usa la descarga común.', error);
		descargaComun(enlace);
	}
}

export function iniciarGuardarComo(): void {
	if (!window.showSaveFilePicker) return; // sin la API: descarga común

	document.querySelectorAll<HTMLAnchorElement>('a[data-guardar-como]').forEach((enlace) => {
		enlace.addEventListener('click', (evento) => {
			evento.preventDefault();
			void guardarComo(enlace);
		});
	});
}
