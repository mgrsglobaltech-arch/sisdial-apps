import { create } from 'zustand';
import { TODAY_ADS } from '@sisdial/core';

interface State {
  onDuty: boolean;
  since: number;
  done: Record<string, number>;
  set: (p: Partial<State>) => void;
  addProof: (id: string) => void;
}
export const useD = create<State>((set) => ({
  onDuty: false,
  since: 0,
  done: Object.fromEntries(TODAY_ADS.map((a) => [a.id, a.proofsDone])),
  set: (p) => set(p),
  addProof: (id) => set((s) => ({ done: { ...s.done, [id]: (s.done[id] ?? 0) + 1 } })),
}));
