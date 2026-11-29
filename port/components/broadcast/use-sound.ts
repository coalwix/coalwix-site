"use client"

// CoaLwiX: the built-in soundtrack is dropped. This stand-in keeps the same shape so the components that
// use it don't change (smaller merges with upstream); its buttons are hidden in app/coalwix.css.
const silent = {
  on: false,
  toggle: async () => {},
  volume: 0,
  setVolume: (_v: number) => {},
  cue: (_c: unknown) => {},
  track: { title: "", mood: "" },
  next: () => {},
  previous: () => {},
}

export function useSound(_active: boolean) {
  return silent
}
