import { getDb } from "./firebase";

/** Every document in a collection, with its Firestore id kept as `_docId`. */
export async function listCollection<T>(name: string): Promise<T[]> {
  const db = await getDb();
  const { collection, getDocs } = await import("firebase/firestore/lite");
  const snapshot = await getDocs(collection(db, name));
  return snapshot.docs.map((d) => ({ ...(d.data() as T), _docId: d.id }));
}

/** Create or replace one item. Items are keyed by their `id`, matching the existing data. */
export async function putItem(name: string, item: { id: number | string } & Record<string, unknown>) {
  const db = await getDb();
  const { doc, setDoc } = await import("firebase/firestore/lite");
  const { _docId, ...data } = item as Record<string, unknown>;
  await setDoc(doc(db, name, String(_docId ?? item.id)), stripUndefined(data));
}

export async function removeItem(name: string, item: { id: number | string; _docId?: string }) {
  const db = await getDb();
  const { doc, deleteDoc } = await import("firebase/firestore/lite");
  await deleteDoc(doc(db, name, String(item._docId ?? item.id)));
}

/** Add a document with an auto id (used for public submissions). */
export async function addItem(name: string, data: Record<string, unknown>) {
  const db = await getDb();
  const { collection, addDoc } = await import("firebase/firestore/lite");
  await addDoc(collection(db, name), stripUndefined(data));
}

/** Create a document at a fixed id. Fails if it already exists and rules forbid updates. */
export async function createAt(name: string, id: string, data: Record<string, unknown>) {
  const db = await getDb();
  const { doc, setDoc } = await import("firebase/firestore/lite");
  await setDoc(doc(db, name, id), stripUndefined(data));
}

export async function getSettings<T>(id: string): Promise<Partial<T> | null> {
  const db = await getDb();
  const { doc, getDoc } = await import("firebase/firestore/lite");
  const snapshot = await getDoc(doc(db, "settings", id));
  return snapshot.exists() ? (snapshot.data() as Partial<T>) : null;
}

export async function putSettings(id: string, data: object) {
  const db = await getDb();
  const { doc, setDoc } = await import("firebase/firestore/lite");
  await setDoc(doc(db, "settings", id), stripUndefined(data as Record<string, unknown>));
}

/** Firestore rejects `undefined` anywhere in a document. */
export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) return value.map(stripUndefined) as T;
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => [k, stripUndefined(v)]),
    ) as T;
  }
  return value;
}
