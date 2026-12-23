import React, { useEffect, useMemo, useRef } from 'react';
import * as maplibreNS from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { DARK_STYLE } from './style';
import type { MapViewProps } from './types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const maplibregl: typeof maplibreNS = ((maplibreNS as any).default ?? maplibreNS) as typeof maplibreNS;
type maplibregl = typeof maplibreNS;

const CSS = `
.sd-map .maplibregl-ctrl-attrib{background:rgba(14,16,20,.6)!important;color:#6d737c;font:10px Inter_400Regular,sans-serif}
.sd-map .maplibregl-ctrl-attrib a{color:#8a9099}
.sd-map .maplibregl-ctrl-attrib-button{filter:invert(1);opacity:.5}
.sd-cluster{display:flex;flex-direction:column;align-items:center;cursor:pointer;transition:opacity .35s, transform .35s}
.sd-cluster .b{position:relative;width:42px;height:42px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#b6dc78,#99C353 60%,#6f9a33);display:flex;align-items:center;justify-content:center;font:700 16px SpaceGrotesk_700Bold,sans-serif;color:#14161A;box-shadow:0 0 0 5px rgba(153,195,83,.18),0 0 22px rgba(153,195,83,.55)}
.sd-cluster .b:before,.sd-cluster .b:after{content:'';position:absolute;inset:-6px;border-radius:50%;border:2px solid #99C353;animation:sdp 2.4s infinite ease-out}
.sd-cluster .b:after{animation-delay:1.2s}
.sd-cluster .l{margin-top:8px;padding:4px 10px;border-radius:99px;background:rgba(20,22,26,.85);border:1px solid #2c3037;color:#fff;font:600 12px Inter_600SemiBold,sans-serif;white-space:nowrap;backdrop-filter:blur(6px)}
.sd-cluster:hover{transform:scale(1.06)}
.sd-pin{display:flex;flex-direction:column;align-items:center;cursor:pointer;transition:opacity .35s}
.sd-pin .dot{position:relative;width:22px;height:22px;border-radius:50%;background:#99C353;border:3px solid #14161A;box-shadow:0 0 0 2px #99C353,0 0 22px rgba(153,195,83,.8);transition:transform .3s cubic-bezier(.3,1.6,.5,1),background .3s}
.sd-pin .dot:before{content:'';position:absolute;inset:-9px;border-radius:50%;border:2px solid rgba(153,195,83,.7);animation:sdp 2s infinite ease-out}
.sd-pin .tag{margin-bottom:8px;display:flex;align-items:center;gap:6px;padding:6px 11px;border-radius:12px;background:#14161A;border:1px solid #2c3037;color:#fff;font:600 12.5px Inter_600SemiBold,sans-serif;white-space:nowrap;box-shadow:0 8px 22px rgba(0,0,0,.45);transition:all .3s}
.sd-pin .tag small{color:#99C353;font:600 11px Inter_600SemiBold,sans-serif}
.sd-pin .tick{display:none;width:16px;height:16px;border-radius:50%;background:#14161A;color:#99C353;font:700 11px sans-serif;align-items:center;justify-content:center}
.sd-pin.sel .tag{background:#99C353;color:#14161A;border-color:#99C353;transform:translateY(-2px)}
.sd-pin.sel .tag small{color:#14161A}
.sd-pin.sel .tick{display:flex}
.sd-pin.sel .dot{transform:scale(1.25);background:#fff}
.sd-pin:hover .dot{transform:scale(1.2)}
.sd-pin.drop{animation:sddrop .7s cubic-bezier(.3,1.5,.5,1) both}
.sd-live{width:34px;height:34px;border-radius:50%;background:#99C353;border:3px solid #14161A;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 8px rgba(153,195,83,.2),0 0 30px #99C353}
.sd-live svg{width:16px;height:16px}
.sd-livewrap{display:flex;flex-direction:column;align-items:center;cursor:pointer;transition:opacity .3s}
.sd-livewrap .sd-live{transition:transform .35s cubic-bezier(.3,1.6,.5,1)}
.sd-livetag{margin-bottom:6px;padding:4px 9px;border-radius:10px;background:#14161A;border:1px solid #2c3037;color:#fff;font:600 11.5px Inter_600SemiBold,sans-serif;white-space:nowrap;transition:all .3s}
.sd-livewrap.sel .sd-live{transform:scale(1.3)}
.sd-livewrap.sel .sd-livetag{background:#99C353;color:#14161A;border-color:#99C353}
.sd-livewrap.dim{opacity:.45}
.sd-hide{opacity:0!important;pointer-events:none}
@keyframes sdp{0%{transform:scale(.9);opacity:.9}100%{transform:scale(2.1);opacity:0}}
@keyframes sddrop{0%{transform:translateY(-40px) scale(.4);opacity:0}100%{transform:translateY(0) scale(1);opacity:1}}
`;
let injected = false;

const TRUCK = `<svg viewBox="0 0 24 24" fill="none" stroke="#14161A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>`;
type Live = NonNullable<MapViewProps['lives']>[number];
function all(live: MapViewProps['live'], lives: MapViewProps['lives']): Live[] {
  if (lives?.length) return lives.filter((l) => l.path.length > 1);
  return live && live.path.length > 1 ? [{ id: 'live', path: live.path, seconds: live.seconds }] : [];
}

export default function MapView({ clusters = [], pins = [], zones = [], focus, onCity, onPin, onZoomChange, live, lives: livesProp, padding, style, interactive = true }: MapViewProps) {
  const el = useRef<HTMLDivElement | null>(null);
  const map = useRef<maplibreNS.Map | null>(null);
  const markers = useRef<Record<string, { m: maplibreNS.Marker; el: HTMLElement }>>({});
  const cb = useRef({ onCity, onPin, onZoomChange });
  cb.current = { onCity, onPin, onZoomChange };
  const zoomRef = useRef(0);

  useEffect(() => {
    if (!injected && typeof document !== 'undefined') {
      const s = document.createElement('style');
      s.textContent = CSS;
      document.head.appendChild(s);
      injected = true;
    }
    if (!el.current) return;
    // The worker ships as a static file (apps/*/public) because the bundler does not emit it.
    maplibregl.setWorkerUrl(`${window.location.origin}/maplibre-gl-worker.mjs`);
    const m = new maplibregl.Map({
      container: el.current,
      style: DARK_STYLE as maplibreNS.StyleSpecification,
      ...(focus?.center ? { center: focus.center, zoom: focus.zoom ?? 12 } : { bounds: [[76.6, 12.4], [84.9, 19.95]] as [[number, number], [number, number]], fitBoundsOptions: { padding: { top: 120, bottom: 230, left: 20, right: 20 } } }),
      attributionControl: { compact: true },
      interactive,
      dragRotate: false,
      pitchWithRotate: false,
      maxZoom: 16.5,
    });
    m.touchZoomRotate.disableRotation();
    map.current = m;
    const apply = () => {
      const z = m.getZoom();
      zoomRef.current = z;
      const city = z < 9.3;
      Object.entries(markers.current).forEach(([k, v]) => v.el.classList.toggle('sd-hide', k.startsWith('c:') ? !city : k.startsWith('p:') ? city : false));
      cb.current.onZoomChange?.(z);
    };
    m.on('zoom', apply);
    m.on('load', () => {
      m.addSource('zones', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      m.addLayer({ id: 'zone-fill', type: 'fill', source: 'zones', paint: { 'fill-color': '#99C353', 'fill-opacity': ['case', ['get', 'sel'], 0.16, 0.06] } });
      m.addLayer({ id: 'zone-line', type: 'line', source: 'zones', paint: { 'line-color': '#99C353', 'line-width': ['case', ['get', 'sel'], 2, 1.2], 'line-dasharray': [2, 1.5], 'line-opacity': 0.8 } });
      syncZones();
    });
    (m as unknown as { _sdApply: () => void })._sdApply = apply;
    const ro = new ResizeObserver(() => m.resize());
    ro.observe(el.current);
    return () => { ro.disconnect(); m.remove(); map.current = null; markers.current = {}; };
  }, []);

  const syncZones = () => {
    const m = map.current;
    const src = m?.getSource('zones') as maplibreNS.GeoJSONSource | undefined;
    if (!src) return;
    src.setData({ type: 'FeatureCollection', features: zones.map((z) => ({ type: 'Feature', properties: { sel: !!z.selected }, geometry: { type: 'Polygon', coordinates: [z.ring] } })) });
  };
  useEffect(syncZones, [JSON.stringify(zones.map((z) => [z.id, z.selected]))]);

  // clusters + pins
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const seen = new Set<string>();
    clusters.forEach((c) => {
      const k = `c:${c.id}`;
      seen.add(k);
      let rec = markers.current[k];
      if (!rec) {
        const e = document.createElement('div');
        e.innerHTML = `<div class="sd-cluster"><div class="b">${c.count}</div><div class="l">${c.name}</div></div>`;
        e.addEventListener('click', (ev) => { ev.stopPropagation(); cb.current.onCity?.(c.id); });
        rec = { el: e, m: new maplibregl.Marker({ element: e, anchor: 'top', offset: [0, -21] }).setLngLat(c.coord).addTo(m) };
        markers.current[k] = rec;
      }
    });
    pins.forEach((p, i) => {
      const k = `p:${p.id}`;
      seen.add(k);
      let rec = markers.current[k];
      if (!rec) {
        const e = document.createElement('div');
        e.innerHTML = `<div class="sd-pin drop" style="animation-delay:${i * 90}ms"><div class="tag"><span class="tick">✓</span><span>${p.name}</span>${p.sub ? `<small>${p.sub}</small>` : ''}</div><div class="dot"></div></div>`;
        e.addEventListener('click', (ev) => { ev.stopPropagation(); cb.current.onPin?.(p.id); });
        rec = { el: e, m: new maplibregl.Marker({ element: e, anchor: 'bottom' }).setLngLat(p.coord).addTo(m) };
        markers.current[k] = rec;
      }
      (rec.el.firstElementChild as HTMLElement).classList.toggle('sel', !!p.selected);
    });
    Object.keys(markers.current).forEach((k) => {
      if (!seen.has(k) && !k.startsWith('live')) { markers.current[k].m.remove(); delete markers.current[k]; }
    });
    (m as unknown as { _sdApply?: () => void })._sdApply?.();
  }, [JSON.stringify(clusters), JSON.stringify(pins)]);

  // camera
  useEffect(() => {
    const m = map.current;
    if (!m || !focus) return;
    const go = () => {
      if (focus.bounds) m.fitBounds(focus.bounds as maplibreNS.LngLatBoundsLike, { padding: padding ? { top: padding * 2, bottom: padding * 2.6, left: padding / 2, right: padding / 2 } : 40, duration: 1800 });
      else m.flyTo({ center: focus.center!, zoom: focus.zoom, duration: 1900, curve: 1.5, essential: true, padding: padding ? { top: padding, bottom: padding * 2.4, left: padding, right: padding } : undefined });
    };
    go();
  }, [JSON.stringify(focus)]);

  // live vehicles moving along their paths (one or many)
  const lives = useMemo(() => all(live, livesProp), [JSON.stringify(live?.path), JSON.stringify(livesProp?.map((l) => [l.id, l.path]))]);
  const liveEls = useRef<Record<string, HTMLElement>>({});
  useEffect(() => {
    const m = map.current;
    if (!m || !lives.length) return;
    const made: { mk: maplibreNS.Marker; id: string }[] = [];
    const addTrails = () => {
      lives.forEach((l) => {
        const sid = `trail-${l.id}`;
        if (m.getSource(sid)) return;
        m.addSource(sid, { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: l.path } } });
        m.addLayer({ id: sid, type: 'line', source: sid, paint: { 'line-color': '#99C353', 'line-width': 4, 'line-opacity': 0.5, 'line-blur': 1 } });
      });
    };
    if (m.isStyleLoaded()) addTrails(); else m.once('load', addTrails);
    lives.forEach((l) => {
      const e = document.createElement('div');
      e.innerHTML = `<div class="sd-livewrap">${l.label ? `<div class="sd-livetag">${l.label}</div>` : ''}<div class="sd-live">${TRUCK}</div></div>`;
      e.addEventListener('click', (ev) => { ev.stopPropagation(); cb.current.onPin?.(l.id); });
      liveEls.current[l.id] = e.firstElementChild as HTMLElement;
      made.push({ id: l.id, mk: new maplibregl.Marker({ element: e, anchor: 'bottom' }).setLngLat(l.path[0]).addTo(m) });
    });
    let raf = 0;
    const t0 = Date.now();
    const tick = () => {
      made.forEach(({ id, mk }, k) => {
        const l = lives.find((x) => x.id === id)!;
        const segs = l.path.length - 1;
        const dur = (l.seconds ?? 30) * 1000;
        const t = ((Date.now() - t0 + k * 4000) % dur) / dur;
        const f = (t < 0.5 ? t * 2 : 2 - t * 2) * segs;
        const i = Math.min(segs - 1, Math.floor(f));
        const r = f - i;
        const a = l.path[i];
        const b = l.path[i + 1];
        mk.setLngLat([a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r]);
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      made.forEach(({ mk }) => mk.remove());
      liveEls.current = {};
      lives.forEach((l) => { const sid = `trail-${l.id}`; if (m.getLayer(sid)) m.removeLayer(sid); if (m.getSource(sid)) m.removeSource(sid); });
    };
  }, [lives]);
  // highlight the selected live vehicle without restarting the animation
  const selKey = JSON.stringify(livesProp?.map((l) => [l.id, !!l.selected]));
  useEffect(() => {
    const anySel = livesProp?.some((l) => l.selected);
    livesProp?.forEach((l) => {
      const el = liveEls.current[l.id];
      if (!el) return;
      el.classList.toggle('sel', !!l.selected);
      el.classList.toggle('dim', !!anySel && !l.selected);
    });
  }, [selKey, lives]);

  return <div ref={el} className="sd-map" style={{ position: 'absolute', inset: 0, background: '#0E1014', ...(style as object) }} />;
}
