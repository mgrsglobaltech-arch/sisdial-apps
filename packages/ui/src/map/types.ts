export interface MapViewProps {
  clusters?: { id: string; name: string; count: number; coord: [number, number] }[];
  pins?: { id: string; name: string; sub?: string; coord: [number, number]; selected?: boolean }[];
  zones?: { id: string; ring: [number, number][]; selected?: boolean }[];
  focus?: { center?: [number, number]; zoom?: number; bounds?: [[number, number], [number, number]]; key?: number };
  onCity?: (id: string) => void;
  onPin?: (id: string) => void;
  onZoomChange?: (z: number) => void;
  live?: { path: [number, number][]; seconds?: number };
  /** Several live vehicles at once; tap calls onPin(id). */
  lives?: { id: string; label?: string; path: [number, number][]; seconds?: number; selected?: boolean }[];
  padding?: number;
  style?: object;
  interactive?: boolean;
}
