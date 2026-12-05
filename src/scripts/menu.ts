/**
 * Mejora progresiva de los desplegables del menú de escritorio.
 *
 * Sin JavaScript el menú funciona igual (son <details>). Esto solo agrega lo que
 * una persona espera de un desplegable: que se cierre con Escape y al hacer clic
 * afuera. Escape devuelve el foco al grupo, para no perder la posición al
 * navegar con teclado.
 */
export function iniciarMenu(): void {
	const grupos = [...document.querySelectorAll<HTMLDetailsElement>('.menu__grupo')];

	document.addEventListener('keydown', (evento) => {
		if (evento.key !== 'Escape') return;
		const abierto = grupos.find((grupo) => grupo.open);
		if (!abierto) return;
		abierto.open = false;
		abierto.querySelector('summary')?.focus();
	});

	document.addEventListener('click', (evento) => {
		for (const grupo of grupos) {
			if (grupo.open && !grupo.contains(evento.target as Node)) grupo.open = false;
		}
	});
}
