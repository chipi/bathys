// The Globe. The providers' credits are their own wordings, so they are not rephrased or translated.
export const globe = {
	about: 'The planet and its seafloor, turned by hand.',
	stage: 'Globe. Drag to turn it; plus and minus zoom.',
	plain: 'The globe is a plain sphere: no map is held here.',
	altitude: 'above the surface',
	toolbar: 'Globe controls',
	viewControls: 'View controls',
	controls: {
		zoomIn: 'Zoom in',
		zoomOut: 'Zoom out',
		reset: 'Reset view',
		northUp: 'North up'
	},
	sides: 'Side of the globe',
	views: {
		atlantic: 'Atlantic',
		americas: 'Americas',
		northpacific: 'North Pacific',
		southpacific: 'South Pacific',
		indopacific: 'Indo-Pacific',
		africa: 'Africa'
	},
	noWebgl:
		'This browser cannot draw the globe, which needs WebGL 2. Every other page works without it.',
	failed: 'The globe could not be drawn. Reload the page to try again.',
	credits: {
		render: 'Our render, drawn with CesiumJS.',
		sources: 'Sources',
		gebco:
			'GEBCO Compilation Group (2026) GEBCO 2026 Grid (doi:10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa). Not for navigation.',
		nasa: 'Land: NASA Earth Observatory, Blue Marble: Next Generation (July 2004).',
		eox: 'EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016), CC BY 4.0.',
		emodnet:
			'This data product was created by EMODnet (https://emodnet.ec.europa.eu/en/), and is owned by the EU and licensed under the Creative Commons Attribution 4.0 International (CC BY 4.0) license. EMODnet Bathymetry Consortium (2024), EMODnet Digital Bathymetry (DTM 2024), doi:10.12770/cf51df64-56f9-4a99-b1aa-36b8d7b743a1.',
		osm: 'Coast: © OpenStreetMap contributors (ODbL).'
	}
} as const;
