// A chart kept as a picture: the drawing as it stands, with its title above and its credit below.
// Nothing leaves the browser.
const STYLES = [
	'fill',
	'fill-opacity',
	'stroke',
	'stroke-width',
	'stroke-dasharray',
	'stroke-linejoin',
	'font-family',
	'font-size',
	'paint-order',
	'stop-color',
	'stop-opacity'
];
const GROUND = '#030913';
const INK = '#e6f4f7';
const MUTED = '#9db3bf';
const EDGE = 24;

// Words broken into lines no wider than `width`, as `measure` sees them.
export function wrap(text: string, width: number, measure: (line: string) => number): string[] {
	const out: string[] = [];
	for (const word of text.split(' ')) {
		const last = out.at(-1);
		if (last !== undefined && measure(`${last} ${word}`) <= width)
			out[out.length - 1] += ` ${word}`;
		else out.push(word);
	}
	return out;
}

// A copy of the drawing that carries its own styles, which the page's sheet gives it here.
function standalone(svg: SVGSVGElement): string {
	const copy = svg.cloneNode(true) as SVGSVGElement;
	const from = [svg, ...svg.querySelectorAll<SVGElement>('*')];
	const to = [copy, ...copy.querySelectorAll<SVGElement>('*')];
	from.forEach((element, i) => {
		const style = getComputedStyle(element);
		to[i].setAttribute(
			'style',
			STYLES.map((name) => `${name}:${style.getPropertyValue(name)}`).join(';')
		);
	});
	const { width, height } = svg.viewBox.baseVal;
	copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
	copy.setAttribute('width', String(width));
	copy.setAttribute('height', String(height));
	return new XMLSerializer().serializeToString(copy);
}

export async function savePicture(
	svg: SVGSVGElement,
	said: { title: string; line: string; credit: string; file: string }
): Promise<void> {
	const chart = new Image();
	chart.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(standalone(svg))}`;
	await chart.decode();
	const width = chart.width + 2 * EDGE;
	const canvas = document.createElement('canvas');
	const pen = canvas.getContext('2d')!;
	const family = getComputedStyle(svg).fontFamily;
	const lines = (text: string, size: number) => {
		pen.font = `${size}px ${family}`;
		return wrap(text, width - 2 * EDGE, (line) => pen.measureText(line).width);
	};
	const title = lines(said.title, 22);
	const line = lines(said.line, 13);
	const credit = lines(said.credit, 12);
	const top = EDGE + title.length * 28 + line.length * 18 + 8;
	const height = top + chart.height + 16 + credit.length * 17 + EDGE;
	canvas.width = width * 2;
	canvas.height = height * 2;
	pen.scale(2, 2);
	pen.fillStyle = GROUND;
	pen.fillRect(0, 0, width, height);
	const write = (text: string[], size: number, colour: string, from: number, lead: number) => {
		pen.font = `${size}px ${family}`;
		pen.fillStyle = colour;
		text.forEach((one, i) => pen.fillText(one, EDGE, from + (i + 1) * lead - 6));
	};
	write(title, 22, INK, EDGE, 28);
	write(line, 13, MUTED, EDGE + title.length * 28, 18);
	pen.drawImage(chart, EDGE, top);
	write(credit, 12, MUTED, top + chart.height + 16, 17);
	const link = document.createElement('a');
	link.download = said.file;
	link.href = canvas.toDataURL('image/png');
	link.click();
}
