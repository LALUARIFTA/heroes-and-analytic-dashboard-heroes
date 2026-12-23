import { DEFAULT_DATA } from './demo.js';

const key = `heroes-commerce:v1:${new URL('.', location.href).pathname}`;

export function loadState() {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // Storage can be unavailable or contain an unreadable saved snapshot.
  }
  return structuredClone(DEFAULT_DATA);
}

export function persistState(state) {
  localStorage.setItem(key, JSON.stringify(state));
}
