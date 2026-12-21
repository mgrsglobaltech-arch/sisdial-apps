/**
 * A custom dark map style in Sisdial colours, on free OpenStreetMap vector tiles (OpenFreeMap,
 * OpenMapTiles schema). Swap to Google Maps in Phase 1.
 */
export const DARK_STYLE = {
  version: 8,
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources: {
    omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
  },
  layers: [
    { id: 'bg', type: 'background', paint: { 'background-color': '#0E1014' } },
    { id: 'landcover', type: 'fill', source: 'omt', 'source-layer': 'landcover', paint: { 'fill-color': '#121A13', 'fill-opacity': 0.6 } },
    { id: 'park', type: 'fill', source: 'omt', 'source-layer': 'park', paint: { 'fill-color': '#14201A', 'fill-opacity': 0.8 } },
    { id: 'landuse', type: 'fill', source: 'omt', 'source-layer': 'landuse', filter: ['in', 'class', 'residential', 'commercial', 'retail'], paint: { 'fill-color': '#15181D', 'fill-opacity': 0.7 } },
    { id: 'water', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-color': '#0A1620' } },
    { id: 'waterway', type: 'line', source: 'omt', 'source-layer': 'waterway', paint: { 'line-color': '#0F2230', 'line-width': 1 } },
    { id: 'building', type: 'fill', source: 'omt', 'source-layer': 'building', minzoom: 14, paint: { 'fill-color': '#1A1D23', 'fill-outline-color': '#23272E' } },
    {
      id: 'road-minor', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 11,
      filter: ['in', 'class', 'minor', 'service', 'tertiary', 'street'],
      paint: { 'line-color': '#232830', 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.4, 16, 3] },
    },
    {
      id: 'road-secondary', type: 'line', source: 'omt', 'source-layer': 'transportation',
      filter: ['in', 'class', 'secondary', 'primary'],
      paint: { 'line-color': '#2E3540', 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 0.4, 16, 5] },
    },
    {
      id: 'road-major', type: 'line', source: 'omt', 'source-layer': 'transportation',
      filter: ['in', 'class', 'trunk', 'motorway'],
      paint: { 'line-color': '#4E6A2E', 'line-opacity': 0.75, 'line-width': ['interpolate', ['linear'], ['zoom'], 5, 0.6, 16, 6] },
    },
    { id: 'rail', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['==', 'class', 'rail'], minzoom: 10, paint: { 'line-color': '#2A2E36', 'line-dasharray': [2, 2], 'line-width': 1 } },
    { id: 'state', type: 'line', source: 'omt', 'source-layer': 'boundary', filter: ['==', 'admin_level', 4], paint: { 'line-color': '#5B6470', 'line-dasharray': [3, 2], 'line-width': 1.1, 'line-opacity': 0.7 } },
    {
      id: 'road-label', type: 'symbol', source: 'omt', 'source-layer': 'transportation_name', minzoom: 14,
      layout: { 'symbol-placement': 'line', 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']], 'text-font': ['Noto Sans Regular'], 'text-size': 10.5 },
      paint: { 'text-color': '#6D737C', 'text-halo-color': '#0E1014', 'text-halo-width': 1.4 },
    },
    {
      id: 'place-small', type: 'symbol', source: 'omt', 'source-layer': 'place', minzoom: 11,
      filter: ['in', 'class', 'suburb', 'neighbourhood', 'quarter'],
      layout: { 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']], 'text-font': ['Noto Sans Regular'], 'text-size': 11, 'text-transform': 'uppercase', 'text-letter-spacing': 0.08 },
      paint: { 'text-color': '#6D737C', 'text-halo-color': '#0E1014', 'text-halo-width': 1.4 },
    },
    {
      id: 'place-town', type: 'symbol', source: 'omt', 'source-layer': 'place', minzoom: 7,
      filter: ['in', 'class', 'town'],
      layout: { 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']], 'text-font': ['Noto Sans Regular'], 'text-size': 11.5 },
      paint: { 'text-color': '#7E848D', 'text-halo-color': '#0E1014', 'text-halo-width': 1.4 },
    },
    {
      id: 'place-city', type: 'symbol', source: 'omt', 'source-layer': 'place', filter: ['==', 'class', 'city'],
      layout: { 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']], 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 5, 11, 10, 15] },
      paint: { 'text-color': '#B9BEC6', 'text-halo-color': '#0E1014', 'text-halo-width': 1.6 },
    },
    {
      id: 'place-state', type: 'symbol', source: 'omt', 'source-layer': 'place', filter: ['==', 'class', 'state'], maxzoom: 8,
      layout: { 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']], 'text-font': ['Noto Sans Bold'], 'text-size': 12, 'text-transform': 'uppercase', 'text-letter-spacing': 0.3 },
      paint: { 'text-color': '#4C535C', 'text-halo-color': '#0E1014', 'text-halo-width': 1 },
    },
  ],
};
