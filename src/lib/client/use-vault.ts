"use client";

import { useSyncExternalStore } from "react";
import { vault, type VaultEntry } from "./vault";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === "wishora:gifts") listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function notifyVault() {
  for (const listener of listeners) listener();
}

/** The raw vault string; `undefined` during server rendering and hydration. */
function useVaultRaw(): string | null | undefined {
  return useSyncExternalStore(
    subscribe,
    () => localStorage.getItem("wishora:gifts"),
    () => undefined,
  );
}

/** Vault entries, or `null` until the browser has been read (server render / hydration). */
export function useVaultEntries(): VaultEntry[] | null {
  const raw = useVaultRaw();
  return raw === undefined ? null : vault.list();
}

export function useVaultEntry(publicId: string): VaultEntry | null | undefined {
  const raw = useVaultRaw();
  if (raw === undefined) return undefined;
  return vault.get(publicId);
}
