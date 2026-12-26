// A point lies over the globe and takes the press, so that a press on it opens its card. Once the
// pointer moves it was meant for the globe: the press is handed to the canvas, from where it began.
const SLOP = 6;

export function passDrag(down: PointerEvent, canvas: Element): void {
	if (down.button !== 0 || !down.isPrimary) return;
	const { pointerId, pointerType, clientX, clientY } = down;

	const end = () => {
		window.removeEventListener('pointermove', move as EventListener);
		window.removeEventListener('pointerup', end);
		window.removeEventListener('pointercancel', end);
	};
	const move = (e: PointerEvent) => {
		if (e.pointerId !== pointerId) return;
		if (Math.hypot(e.clientX - clientX, e.clientY - clientY) <= SLOP) return;
		end();
		canvas.dispatchEvent(
			new PointerEvent('pointerdown', {
				pointerId,
				pointerType,
				clientX,
				clientY,
				isPrimary: true,
				button: 0,
				buttons: 1,
				bubbles: true
			})
		);
		// What follows goes to the canvas, and no click reaches the point.
		canvas.setPointerCapture(pointerId);
	};
	window.addEventListener('pointermove', move as EventListener);
	window.addEventListener('pointerup', end);
	window.addEventListener('pointercancel', end);
}
