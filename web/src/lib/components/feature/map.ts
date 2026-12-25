import type { Route } from './types.ts';

// The mock-up's map(): the frame, marks and names, all in percent of the base picture.
export function drawRoute(route: Route) {
	const { pos, segs, labels, pts, phases } = route;
	const used = [
		...new Set(segs.length ? segs.flatMap((s) => [s[0], s[1]]) : labels.map((_, i) => i))
	];
	const xy = used.filter((i) => pos[i]).map((i) => pos[i]);
	const xs = xy.map((p) => p[0]);
	const ys = xy.map((p) => p[1]);
	const x0 = Math.min(...xs);
	const x1 = Math.max(...xs);
	const y0 = Math.min(...ys);
	const y1 = Math.max(...ys);
	let w = Math.max((x1 - x0) * 1.6, 44);
	let h = Math.max((y1 - y0) * 1.35, 24);
	const ratio = Math.min(1.25, Math.max(0.8, w / h));
	if (w / h > ratio) h = w / ratio;
	else w = h * ratio;
	if (w > 100) {
		h = (h * 100) / w;
		w = 100;
	}
	if (h > 100) {
		w = (w * 100) / h;
		h = 100;
	}
	const vx = Math.min(Math.max((x0 + x1) / 2 - w / 2, 0), 100 - w);
	const vy = Math.min(Math.max((y0 + y1) / 2 - h / 2, 0), 100 - h);
	const size = w * 0.036;
	const r = w * 0.012;

	const phaseOf = (months: number[]) =>
		phases.find((phase) => months.some((m) => phase[2].includes(m)));

	const legs = segs.flatMap(([a, b, dash]) => {
		const pa = pos[a];
		const pb = pos[b];
		if (!pa || !pb) return [];
		const ma = pts[a] ?? [];
		const mb = pts[b] ?? [];
		const common = ma.filter((m) => mb.includes(m));
		const phase = phaseOf(common.length ? common.slice(-1) : mb.length ? [mb[0]] : ma);
		const angle = (Math.atan2(pb[1] - pa[1], pb[0] - pa[0]) * 180) / Math.PI;
		const c = r * 1.6;
		return {
			d: `M${pa[0]} ${pa[1]} L${pb[0]} ${pb[1]}`,
			colour: phase?.[1] ?? '#f0c4ff',
			dashed: !!dash,
			chevron:
				Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) > c * 6
					? {
							d: `M${c} 0 L${-c} ${-c} L${-c * 0.4} 0 L${-c} ${c} Z`,
							at: `translate(${(pa[0] + pb[0]) / 2} ${(pa[1] + pb[1]) / 2}) rotate(${angle})`
						}
					: null
		};
	});

	const points: { i: number; x: number; y: number }[] = [];
	const names: { x: number; y: number; end: boolean; text: string }[] = [];
	const placed: number[][] = [];
	for (const i of used) {
		const p = pos[i];
		if (!p) continue;
		points.push({ i, x: p[0], y: p[1] });
		// A name that would sit on one already placed is left out; its point stays.
		if (placed.some((q) => Math.abs(q[1] - p[1]) < size * 1.25 && Math.abs(q[0] - p[0]) < w * 0.45))
			continue;
		placed.push(p);
		const end = p[0] > vx + w * 0.62;
		names.push({
			x: p[0] + (end ? -r * 2.2 : r * 2.2),
			y: p[1] - size * 0.1,
			end,
			text: labels[i]
		});
	}

	const notes = route.callouts
		.filter(([i]) => pos[i])
		.map(([i, title, text]) => ({ x: pos[i][0], y: pos[i][1], title, text }));

	return {
		viewBox: `${vx} ${vy} ${w} ${h}`,
		ratio: (w / h).toFixed(3),
		size,
		r,
		legs,
		points,
		names,
		notes
	};
}
