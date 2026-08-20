/**
 * ETW Trades Firebase configuration.
 *
 * Replace the placeholder values below with the Web App config from:
 * Firebase Console → Project settings → Your apps.
 *
 * Keep Firestore security rules and any admin authentication in Firebase,
 * not in the client bundle. This file intentionally contains no secrets.
 */
export const firebaseConfig = {
  apiKey: "AIzaSyA3erEv6FKbbSo-3lleyxZKUwutzGp5TFU",
  authDomain: "etw-trades.firebaseapp.com",
  projectId: "etw-trades",
  storageBucket: "etw-trades.firebasestorage.app",
  messagingSenderId: "365563313809",
  appId: "1:365563313809:web:66a42472207e4048a44930",
};

export function isFirebaseConfigured() {
  return !Object.values(firebaseConfig).some((value) =>
    value.includes("PASTE_"),
  );
}