// The browser's reader of the day file; ocean/bathys_ocean/dayfile.py writes it and states the format.
export const LAND = 255;
// The planes hold this where there is no value, land included.
export const MISSING = -32768;

export interface DayData {
	day: string;
	cols: number;
	rows: number;
	scale: number;
	lat0: number;
	lon0: number;
	step: number;
	// Rows from the south, columns eastward from 0 degrees; degrees C times `scale`.
	sst: Int16Array;
	anom: Int16Array;
	err: Int16Array;
	// `LAND`, else the ice cover in percent.
	mask: Uint8Array;
	// Set by `readValid`: the values it took out, as the bits of `OUT_OF_RANGE`.
	outOfRange?: Uint8Array;
}

// Route 25 states Content-Encoding, which fetch has already undone; a plain copy of the file has not.
async function inflate(buffer: ArrayBuffer): Promise<ArrayBuffer> {
	const head = new Uint8Array(buffer.slice(0, 2));
	if (head[0] !== 0x1f || head[1] !== 0x8b) return buffer;
	const stream = new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'));
	return new Response(stream).arrayBuffer();
}

export async function decode(buffer: ArrayBuffer): Promise<DayData> {
	const body = await inflate(buffer);
	const refuse = () => new Error('not a day file of version 1');
	if (body.byteLength < 32) throw refuse();
	const header = new DataView(body);
	// "BSST", then the version.
	if (header.getUint32(0) !== 0x42535354 || header.getUint16(4, true) !== 1) throw refuse();
	const size = header.getUint16(6, true);
	const cols = header.getUint16(8, true);
	const rows = header.getUint16(10, true);
	const cells = cols * rows;
	if (body.byteLength !== size + 7 * cells) throw refuse();
	const stamp = String(header.getUint32(12, true));
	const missing = header.getInt16(18, true);
	const mask = new Uint8Array(body, size + 6 * cells, cells);

	const plane = (index: number): Int16Array => {
		const low = new Uint8Array(body, size + 2 * cells * index, cells);
		const high = new Uint8Array(body, size + 2 * cells * index + cells, cells);
		const out = new Int16Array(cells);
		for (let r = 0, i = 0; r < rows; r++) {
			// The running sum of the row's residuals is the difference to the row below.
			let rise = 0;
			for (let c = 0; c < cols; c++, i++) {
				const zigzag = low[i] | (high[i] << 8);
				rise += (zigzag >>> 1) ^ -(zigzag & 1);
				// The array wraps at 16 bits, as the encoder's sums do.
				out[i] = (r ? out[i - cols] : 0) + rise;
			}
		}
		// Only after the sums: a land cell's stored number is part of its neighbours' prediction.
		for (let i = 0; i < cells; i++) {
			if (mask[i] === LAND || out[i] === missing) out[i] = MISSING;
		}
		return out;
	};

	return {
		day: `${stamp.slice(0, 4)}-${stamp.slice(4, 6)}-${stamp.slice(6)}`,
		cols,
		rows,
		scale: header.getUint16(16, true),
		lat0: header.getFloat32(20, true),
		lon0: header.getFloat32(24, true),
		step: header.getFloat32(28, true),
		sst: plane(0),
		anom: plane(1),
		err: plane(2),
		mask
	};
}
