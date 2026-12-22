import { getAuthInstance, isFirebaseConfigured } from "./firebase";

export type AdminUser = { email: string | null; uid: string };

export async function watchAdmin(callback: (user: AdminUser | null) => void): Promise<() => void> {
  if (!isFirebaseConfigured) {
    callback(null);
    return () => {};
  }
  const [{ onAuthStateChanged }, auth] = await Promise.all([import("firebase/auth"), getAuthInstance()]);
  return onAuthStateChanged(auth, (user) => callback(user ? { email: user.email, uid: user.uid } : null));
}

const messages: Record<string, string> = {
  "auth/invalid-credential": "That email and password don't match an admin account.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/user-disabled": "This admin account has been disabled.",
  "auth/too-many-requests": "Too many attempts. Wait a minute, then try again.",
  "auth/network-request-failed": "Can't reach the sign-in service. Check your connection.",
};

export async function signIn(email: string, password: string) {
  const [{ signInWithEmailAndPassword }, auth] = await Promise.all([import("firebase/auth"), getAuthInstance()]);
  try {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  } catch (error) {
    const code = (error as { code?: string }).code ?? "";
    throw new Error(messages[code] ?? "Sign-in failed. Check your details and try again.");
  }
}

export async function sendReset(email: string) {
  const [{ sendPasswordResetEmail }, auth] = await Promise.all([import("firebase/auth"), getAuthInstance()]);
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOut() {
  const [{ signOut: firebaseSignOut }, auth] = await Promise.all([import("firebase/auth"), getAuthInstance()]);
  await firebaseSignOut(auth);
}

/** Proof of the current sign-in, for the newsletter server. */
export async function adminToken() {
  const user = (await getAuthInstance()).currentUser;
  if (!user) throw new Error("Sign in again, then retry.");
  return user.getIdToken();
}
