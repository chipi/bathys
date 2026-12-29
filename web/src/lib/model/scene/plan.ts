// Which passes over the scene each animation frame draws. A pass draws the whole craft once, so a
// frame of two passes costs twice the scene: no frame draws more, whatever has changed (RFC-021).
// A change to what stands where needs all four: the contact shadow, the shadow of the studio's light,
// the depth the soft shade is worked out from, and the picture. They are spread over three frames.

export type Pass = 'contact' | 'shadow' | 'depth' | 'colour';

export const FRAMES = {
	// Off screen: the picture shown stays as it is.
	contact: ['contact'],
	// Off screen: the cast shadow is drawn on the way into the depth pass.
	shadow: ['shadow', 'depth'],
	// The picture, with its shade where the camera or the craft has moved since it was worked out.
	screen: ['depth', 'colour']
} as const satisfies Record<string, readonly Pass[]>;

export const PASSES_AT_MOST = Math.max(...Object.values(FRAMES).map((passes) => passes.length));
