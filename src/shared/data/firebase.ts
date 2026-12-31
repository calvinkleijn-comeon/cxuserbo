import { initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';

// Switching to a real cloud Firebase project later only requires changing this
// config (and disabling the emulator connection below).
const firebaseConfig = {
  apiKey: 'demo-api-key',
  authDomain: 'demo-cx-backoffice.firebaseapp.com',
  projectId: 'demo-cx-backoffice',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const EMULATOR_HOST = '127.0.0.1';
export const EMULATOR_PORT = 8080;

// Guard against connecting twice during Vite hot-reloads in development.
const globalForFirebase = globalThis as typeof globalThis & {
  __cxboFirestoreEmulatorConnected?: boolean;
};

export const isUsingEmulator =
  import.meta.env.DEV || import.meta.env.VITE_USE_EMULATOR === 'true';

if (isUsingEmulator && !globalForFirebase.__cxboFirestoreEmulatorConnected) {
  connectFirestoreEmulator(db, EMULATOR_HOST, EMULATOR_PORT);
  globalForFirebase.__cxboFirestoreEmulatorConnected = true;
}
