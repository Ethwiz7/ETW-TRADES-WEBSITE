/**
 * Firestore-backed content store for admin-editable collections
 * (brokers, education lessons, blog posts) and site settings
 * (homepage hero copy, CTA labels).
 *
 * Falls back to `null` whenever Firebase is not configured yet
 * (see src/lib/firebase.ts), so callers can keep using their local
 * seed/demo data until real credentials are added.
 */
import { isFirebaseConfigured, firebaseConfig } from "./firebase";

async function getDb() {
  if (!isFirebaseConfigured()) return null;
  const { getApps, initializeApp } = await import("firebase/app");
  const { getFirestore } = await import("firebase/firestore");
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  return getFirestore(app);
}

/** Fetch every document in a collection. Returns null if Firebase isn't configured. */
export async function fetchCollection<T>(name: string): Promise<T[] | null> {
  const db = await getDb();
  if (!db) return null;
  const { collection, getDocs } = await import("firebase/firestore");
  const snapshot = await getDocs(collection(db, name));
  return snapshot.docs.map((docSnapshot) => docSnapshot.data() as T);
}

/** Create or overwrite a single item (keyed by String(item.id)). */
export async function saveItem<T extends { id: number }>(name: string, item: T): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  const { doc, setDoc } = await import("firebase/firestore");
  await setDoc(doc(db, name, String(item.id)), item as Record<string, unknown>);
  return true;
}

/** Remove a single item by id. */
export async function deleteItem(name: string, id: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  const { doc, deleteDoc: firestoreDeleteDoc } = await import("firebase/firestore");
  await firestoreDeleteDoc(doc(db, name, String(id)));
  return true;
}

/** Read a single settings document (e.g. "homepage" or "ctas"). */
export async function fetchSettings<T>(id: string): Promise<T | null> {
  const db = await getDb();
  if (!db) return null;
  const { doc, getDoc } = await import("firebase/firestore");
  const snapshot = await getDoc(doc(db, "settings", id));
  return snapshot.exists() ? (snapshot.data() as T) : null;
}

/** Write a single settings document. */
export async function saveSettings<T extends Record<string, unknown>>(id: string, data: T): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  const { doc, setDoc } = await import("firebase/firestore");
  await setDoc(doc(db, "settings", id), data);
  return true;
}

export { isFirebaseConfigured };
