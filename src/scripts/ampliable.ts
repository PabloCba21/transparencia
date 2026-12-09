/**
 * Pantalla completa para las imágenes de <ImagenAmpliable>.
 * Usa la Fullscreen API del navegador: no hay ventana modal propia que mantener.
 */
export function iniciarImagenesAmpliables(): void {
	// Algunos navegadores (o un iframe sin permiso) no la soportan: el botón queda oculto
	if (!document.fullscreenEnabled) return;

	document.querySelectorAll<HTMLElement>('[data-ampliable]').forEach((figura) => {
		const imagen = figura.querySelector<HTMLImageElement>('[data-ampliable-imagen]');
		const boton = figura.querySelector<HTMLButtonElement>('[data-ampliable-boton]');
		if (!imagen || !boton) return;

		const alternar = () => {
			if (document.fullscreenElement) {
				void document.exitFullscreen();
			} else {
				void imagen.requestFullscreen();
			}
		};

		boton.hidden = false;
		boton.addEventListener('click', alternar);
		imagen.addEventListener('dblclick', alternar);
		imagen.title = 'Doble clic para ver en pantalla completa';
	});
}
