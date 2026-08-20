/**
 * Admin authentication for the /admin content control room.
 *
 * Uses Firebase Auth email/password sign-in. Create the admin user(s) in
 * Firebase Console -> Authentication -> Users (Email/Password provider),
 * after filling in src/lib/firebase.ts with your project config.
 *
 * Until Firebase is configured, the admin route falls back to open access
 * so the demo stays usable — configure Firebase before you deploy this
 * publicly.
 */
import { isFirebaseConfigured, firebaseConfig } from "./firebase";

type AdminUser = { email: string | null; uid: string };

async function getAuthInstance() {
  const { getApps, initializeApp } = await import("firebase/app");
  const { getAuth } = await import("firebase/auth");
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  return getAuth(app);
}

export function isAuthConfigured() {
  return isFirebaseConfigured();
}

/** Subscribes to auth state. Returns an unsubscribe function. Calls back with null if signed out. */
export async function onAdminAuthChanged(callback: (user: AdminUser | null) => void) {
  if (!isFirebaseConfigured()) {
    callback(null);
    return () => {};
  }
  const { onAuthStateChanged } = await import("firebase/auth");
  const auth = await getAuthInstance();
  return onAuthStateChanged(auth, (user) => {
    callback(user ? { email: user.email, uid: user.uid } : null);
  });
}

export async function adminSignIn(email: string, password: string): Promise<{ ok: boolean; message: string }> {
  if (!isFirebaseConfigured()) {
    return { ok: false, message: "Firebase is not configured yet. Add your project config to src/lib/firebase.ts first." };
  }
  try {
    const { signInWithEmailAndPassword } = await import("firebase/auth");
    const auth = await getAuthInstance();
    await signInWithEmailAndPassword(auth, email.trim(), password);
    return { ok: true, message: "Signed in." };
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? String((error as { code: unknown }).code) : "";
    const friendly: Record<string, string> = {
      "auth/invalid-credential": "Incorrect email or password.",
      "auth/user-not-found": "No admin user with that email.",
      "auth/wrong-password": "Incorrect password.",
      "auth/too-many-requests": "Too many attempts. Try again shortly.",
    };
    return { ok: false, message: friendly[code] ?? "Could not sign in. Check your credentials." };
  }
}

export async function adminSignOut(): Promise<void> {
  if (!isFirebaseConfigured()) return;
  const { signOut } = await import("firebase/auth");
  const auth = await getAuthInstance();
  await signOut(auth);
}
