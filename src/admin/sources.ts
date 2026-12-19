import { useContentMutations, useCollection, useSettings } from "@/content/hooks";
import type { CollectionKey, CollectionMap, SettingsKey, SettingsMap } from "@/content/types";
import type { ListSource } from "./ListManager";

type Obj = Record<string, unknown>;

/** A Firestore collection (posts, lessons, brokers). */
export function useCollectionSource<K extends CollectionKey>(name: K, { orderable = false } = {}): ListSource<CollectionMap[K] & Obj> {
  const { items, isLoading } = useCollection(name);
  const m = useContentMutations();
  return {
    items: items as (CollectionMap[K] & Obj)[],
    loading: isLoading,
    key: (item) => String(item.id),
    save: (item) => m.saveItem(name, item),
    remove: (item) => m.deleteItem(name, item),
    move: orderable
      ? async (from, to) => {
          const list = [...items];
          const [moved] = list.splice(from, 1);
          list.splice(to, 0, moved);
          // Only rewrite the items whose position actually changed.
          await Promise.all(list.map((item, order) => ((item as { order?: number }).order === order ? null : m.saveItem(name, { ...item, order }))));
        }
      : undefined,
  };
}

/** An array inside a settings document (books, programs, firms, PDFs…). */
export function useArraySource<T, K extends SettingsKey = SettingsKey>(key: K, path: string, { idKey = "id", filter }: { idKey?: string; filter?: (item: Obj) => boolean } = {}): ListSource<T & Obj> {
  const { data, isLoading } = useSettings(key);
  const m = useContentMutations();
  const all = ((data as Obj)[path] as Obj[] | undefined) ?? [];
  const items = filter ? all.filter(filter) : all;
  const write = (next: Obj[]) => m.saveSettings(key, { ...data, [path]: next } as SettingsMap[K]);
  const source: ListSource<Obj> = {
    items,
    loading: isLoading,
    key: (item) => String(item[idKey]),
    save: async (item) => {
      const exists = all.some((i) => i[idKey] === item[idKey]);
      await write(exists ? all.map((i) => (i[idKey] === item[idKey] ? item : i)) : [...all, item]);
    },
    remove: (item) => write(all.filter((i) => i[idKey] !== item[idKey])),
    // Swap the two items' places in the full array, so filtered views reorder correctly.
    move: async (from, to) => {
      const a = all.indexOf(items[from]);
      const b = all.indexOf(items[to]);
      const next = [...all];
      [next[a], next[b]] = [next[b], next[a]];
      await write(next);
    },
  };
  return source as unknown as ListSource<T & Obj>;
}
