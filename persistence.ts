export type Subscriber = { email: string; joinedAt: string };

const subscriberKey = "etw-trades-subscribers";
const firestoreCollection = "newsletterSubscribers";

async function writeToFirebase(subscriber: Subscriber) {
  const { isFirebaseConfigured, firebaseConfig } = await import("./firebase");
  if (!isFirebaseConfigured()) return;
  const { getApps, initializeApp } = await import("firebase/app");
  const { addDoc, collection, getFirestore } = await import("firebase/firestore");
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  await addDoc(collection(getFirestore(app), firestoreCollection), subscriber);
}

function readSubscribers(): Subscriber[] {
  try {
    const raw = window.localStorage.getItem(subscriberKey);
    return raw ? JSON.parse(raw) as Subscriber[] : [];
  } catch {
    return [];
  }
}

export const newsletterPersistence = {
  async subscribe(email: string): Promise<{ ok: boolean; message: string }> {
    await new Promise((resolve) => window.setTimeout(resolve, 280));
    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      return { ok: false, message: "Enter a valid email address." };
    }
    const subscribers = readSubscribers();
    if (!subscribers.some((subscriber) => subscriber.email === normalized)) {
      const subscriber = { email: normalized, joinedAt: new Date().toISOString() };
      subscribers.push(subscriber);
      window.localStorage.setItem(subscriberKey, JSON.stringify(subscribers));
      try {
        await writeToFirebase(subscriber);
      } catch {
        // Local persistence remains the safe demo fallback if Firebase rules
        // or configuration have not been completed yet.
      }
    }
    return { ok: true, message: "You're on the list. Watch your inbox for the next dispatch." };
  },
  list(): Subscriber[] {
    return readSubscribers();
  },
};