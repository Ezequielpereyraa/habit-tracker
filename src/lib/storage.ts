import type { HabitTrackerState } from "../types/models";

const STORAGE_KEY = "habitTracker:v1";

export function loadState(): HabitTrackerState | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function saveState(state: HabitTrackerState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}
