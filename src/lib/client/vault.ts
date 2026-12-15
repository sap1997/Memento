import type { OccasionId } from "@/lib/occasions";

/**
 * The sender's gifts, kept only in this browser. The edit token is the sender's
 * proof of ownership; the server stores only its hash.
 */
export interface VaultEntry {
  publicId: string;
  editToken: string;
  occasion: OccasionId;
  recipientName: string;
  createdAt: string;
  paid?: boolean;
}

const KEY = "wishora:gifts";

function read(): VaultEntry[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as VaultEntry[]).filter((e) => typeof e?.publicId === "string") : [];
  } catch {
    return [];
  }
}

function write(entries: VaultEntry[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries.slice(0, 50)));
  } catch {
    // Storage full or disabled: the sender can still use payment recovery.
  }
}

export const vault = {
  list: read,
  get: (publicId: string) => read().find((e) => e.publicId === publicId) ?? null,
  save(entry: VaultEntry) {
    write([entry, ...read().filter((e) => e.publicId !== entry.publicId)]);
  },
  update(publicId: string, patch: Partial<VaultEntry>) {
    write(read().map((e) => (e.publicId === publicId ? { ...e, ...patch } : e)));
  },
  remove(publicId: string) {
    write(read().filter((e) => e.publicId !== publicId));
  },
};
