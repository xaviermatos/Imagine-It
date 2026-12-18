export interface FreeUsesState {
  weekStart: number;
  usesCount: number;
}

const FREE_USES_KEY = 'imagine_it_free_uses_weekly';
const MAX_FREE_USES_PER_WEEK = 2;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function getFreeUsesStatus(): { usesLeft: number; usesCount: number; max: number } {
  const now = Date.now();
  let raw = localStorage.getItem(FREE_USES_KEY);
  let state: FreeUsesState;

  if (raw) {
    try {
      state = JSON.parse(raw);
    } catch {
      state = { weekStart: now, usesCount: 0 };
    }
  } else {
    state = { weekStart: now, usesCount: 0 };
  }

  // Check if week expired (7 days)
  if (now - state.weekStart > WEEK_MS) {
    state = { weekStart: now, usesCount: 0 };
    localStorage.setItem(FREE_USES_KEY, JSON.stringify(state));
  }

  const usesCount = state.usesCount;
  const usesLeft = Math.max(0, MAX_FREE_USES_PER_WEEK - usesCount);
  return { usesLeft, usesCount, max: MAX_FREE_USES_PER_WEEK };
}

export function consumeFreeUse(): boolean {
  const now = Date.now();
  let raw = localStorage.getItem(FREE_USES_KEY);
  let state: FreeUsesState;

  if (raw) {
    try {
      state = JSON.parse(raw);
    } catch {
      state = { weekStart: now, usesCount: 0 };
    }
  } else {
    state = { weekStart: now, usesCount: 0 };
  }

  if (now - state.weekStart > WEEK_MS) {
    state = { weekStart: now, usesCount: 0 };
  }

  if (state.usesCount >= MAX_FREE_USES_PER_WEEK) {
    return false;
  }

  state.usesCount += 1;
  localStorage.setItem(FREE_USES_KEY, JSON.stringify(state));
  return true;
}
