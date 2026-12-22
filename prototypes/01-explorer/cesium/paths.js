// Same three paths in both engines (plan 3.1). Each waypoint: camera position
// [lon, lat, altitude m above sea level, negative = under water] and the point it looks at.
export const PATHS = [
  {
    id: 'azores', label: '1 Mid-Atlantic Ridge',
    waypoints: [
      { from: [-29, 37, 12_000_000], to: [-29, 37, 0], seconds: 0 },
      { from: [-29.35, 36.05, 50_000], to: [-29.0, 36.3, -3400], seconds: 5 },
      { from: [-29.0, 36.3, -2000], to: [-28.9, 36.37, -3400], seconds: 6 },
    ],
  },
  {
    id: 'challenger', label: '2 Challenger Deep',
    waypoints: [
      { from: [142.2, 11.3, 12_000_000], to: [142.2, 11.3, 0], seconds: 0 },
      { from: [141.75, 11.05, 50_000], to: [142.2, 11.33, -10000], seconds: 5 },
      { from: [142.0, 11.25, -9400], to: [142.3, 11.37, -10900], seconds: 6 },
    ],
  },
  {
    id: 'gibraltar', label: '3 Strait of Gibraltar',
    waypoints: [
      { from: [-5.75, 36, 12_000_000], to: [-5.75, 36, 0], seconds: 0 },
      { from: [-6.3, 35.8, 30_000], to: [-5.9, 35.9, -350], seconds: 5 },
      { from: [-6.1, 35.85, -150], to: [-5.97, 35.89, -400], seconds: 6 },
    ],
  },
];

// Whole Earth, for judging vertical exaggeration from far away.
export const EARTH = { id: 'earth', label: 'Earth', waypoints: [{ from: [-30, 15, 20_000_000], to: [-30, 15, 0], seconds: 0 }] };

// Cameras for the water views: index = area (azores, challenger, gibraltar) * 2 + (0 slice, 1 curtain).
export const WATER_AREAS = ['azores', 'challenger', 'gibraltar'];
export const WATER_CAMS = {
  id: 'water', label: 'water', waypoints: [
    { from: [-29, 34.0, 250_000], to: [-29, 37.9, -3000], seconds: 0 },
    { from: [-29, 36.3, -1800], to: [-29, 37, -1700], seconds: 0 },
    { from: [142.25, 9.0, 200_000], to: [142.25, 11.5, -3000], seconds: 0 },
    { from: [142.66, 11.53, 25_000], to: [142.2, 11.33, -4000], seconds: 0, fixedFrom: true },
    { from: [-6.0, 34.0, 150_000], to: [-6.0, 36.0, -300], seconds: 0 },
    { from: [-6.4, 35.8, 8_000], to: [-5.8, 35.93, -200], seconds: 0, fixedFrom: true },
  ],
};
