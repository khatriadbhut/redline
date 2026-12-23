"use client";

import { useSyncExternalStore } from "react";
import { type Draft, EMPTY_DRAFT, readDraft } from "@/lib/draft";

const KEY = "overkill:draft:1";

let current: Draft | null = null;
const listeners = new Set<() => void>();

function snapshot(): Draft {
  if (!current) {
    try {
      current = readDraft(localStorage.getItem(KEY)) ?? EMPTY_DRAFT;
    } catch {
      current = EMPTY_DRAFT;
    }
  }
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function updateDraft(change: (draft: Draft) => Draft) {
  current = change(snapshot());
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Private windows can refuse storage. The draft still lives until the tab closes.
  }
  for (const listener of listeners) listener();
}

/** The bill being edited. It survives reloads because every change is written to this browser's storage. */
export function useDraft(): Draft {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY_DRAFT);
}

const never = () => () => {};

/** False while the server's HTML is still on screen, true once the browser has taken over. */
export function useReady(): boolean {
  return useSyncExternalStore(never, () => true, () => false);
}
