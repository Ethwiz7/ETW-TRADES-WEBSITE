import type { FirebaseApp } from "firebase/app";

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? "",
};

export const isFirebaseConfigured = Object.values(firebaseConfig).every(Boolean);

let appPromise: Promise<FirebaseApp> | null = null;

/** Loads the Firebase SDK on first use so it stays out of the initial bundle. */
export function getApp(): Promise<FirebaseApp> {
  if (!isFirebaseConfigured) {
    return Promise.reject(new Error("Firebase isn't configured. Add the VITE_FIREBASE_* values to .env."));
  }
  appPromise ??= import("firebase/app").then(({ getApps, initializeApp }) => getApps()[0] ?? initializeApp(firebaseConfig));
  return appPromise;
}

export async function getDb() {
  const [{ getFirestore }, app] = await Promise.all([import("firebase/firestore/lite"), getApp()]);
  return getFirestore(app);
}

export async function getAuthInstance() {
  const [{ getAuth }, app] = await Promise.all([import("firebase/auth"), getApp()]);
  return getAuth(app);
}

export async function getStorageInstance() {
  const [{ getStorage }, app] = await Promise.all([import("firebase/storage"), getApp()]);
  return getStorage(app);
}
