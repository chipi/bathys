// The list of every part under a craft model is a working tool of its writer, not a page of readers:
// BATHYS_MODEL_PARTS=1 builds it in, and a release never does. Read when the site is built.

/** @param {Record<string, string | undefined>} env */
export const partsListWanted = (env) =>
	env.BATHYS_MODEL_PARTS === '1' && env.BATHYS_RELEASE !== '1';
