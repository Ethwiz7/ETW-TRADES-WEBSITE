import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getSettings, listCollection, putItem, putSettings, removeItem } from "@/lib/db";
import { isFirebaseConfigured } from "@/lib/firebase";
import { withDefaults } from "./defaults";
import type { CollectionKey, CollectionMap, SettingsKey, SettingsMap } from "./types";

/* The cache holds only what's saved in Firestore (or null). Starter content is
   merged in when it's read, so a site update never shows stale defaults. */
export const settingsQuery = <K extends SettingsKey>(key: K) => ({
  queryKey: ["settings", key],
  queryFn: async () => (isFirebaseConfigured ? await getSettings<SettingsMap[K]>(key) : null) as Partial<SettingsMap[K]> | null,
  staleTime: 60_000,
});

export const collectionQuery = <K extends CollectionKey>(name: K) => ({
  queryKey: ["collection", name],
  queryFn: async () => (isFirebaseConfigured ? await listCollection<CollectionMap[K]>(name) : []),
  staleTime: 60_000,
});

export function useSettings<K extends SettingsKey>(key: K) {
  const query = useQuery({ ...settingsQuery(key), select: (stored: Partial<SettingsMap[K]> | null) => withDefaults(key, stored) });
  // `ready` is false only on a first visit before Firestore answers. Sections
  // wait for it, so visitors never see starter text flash before your own.
  return { ...query, data: query.data ?? withDefaults(key, null), ready: query.data !== undefined || query.isError };
}

const sorters: { [K in CollectionKey]: (a: CollectionMap[K], b: CollectionMap[K]) => number } = {
  posts: (a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "") || b.id - a.id,
  lessons: (a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || b.id - a.id,
  brokers: (a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || a.name.localeCompare(b.name),
};

/** The previous site marked unpublished posts by writing "Draft" in place of
    the date, without a status. Read those as real drafts, so they stay hidden
    on the site and show as drafts in the admin. Saving one stores it cleanly. */
export function normalizeLegacy<T extends { status?: string; date?: string; publishedAt?: string }>(item: T): T {
  if (item.status !== "published" && !item.publishedAt && /^\s*draft\s*$/i.test(item.date ?? "")) {
    const { date: _legacyDate, ...rest } = item;
    return { ...rest, status: "draft" } as T;
  }
  return item;
}

/** A collection, sorted. Public pages pass `publishedOnly` to hide drafts. */
export function useCollection<K extends CollectionKey>(name: K, { publishedOnly = false } = {}) {
  const query = useQuery(collectionQuery(name));
  let items = [...(query.data ?? [])].map((item) => normalizeLegacy(item as CollectionMap[K] & { date?: string; publishedAt?: string })).sort(sorters[name] as (a: CollectionMap[K], b: CollectionMap[K]) => number);
  if (publishedOnly) items = items.filter((item) => (item as { status?: string }).status !== "draft");
  return { ...query, items };
}

export function useContentMutations() {
  const client = useQueryClient();
  return {
    async saveSettings<K extends SettingsKey>(key: K, value: SettingsMap[K]) {
      await putSettings(key, value);
      client.setQueryData(["settings", key], value as Partial<SettingsMap[K]>);
    },
    async saveItem<K extends CollectionKey>(name: K, item: CollectionMap[K]) {
      await putItem(name, item as CollectionMap[K] & Record<string, unknown>);
      client.setQueryData<CollectionMap[K][]>(["collection", name], (old = []) => {
        const rest = old.filter((o) => o.id !== item.id);
        return [...rest, item];
      });
    },
    async deleteItem<K extends CollectionKey>(name: K, item: CollectionMap[K]) {
      await removeItem(name, item);
      client.setQueryData<CollectionMap[K][]>(["collection", name], (old = []) => old.filter((o) => o.id !== item.id));
    },
  };
}
