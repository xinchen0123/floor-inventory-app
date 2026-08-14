import { initializeApp, getApps } from 'firebase/app';
import {
  initializeFirestore,
  getFirestore,
  collection,
  memoryLocalCache,
  type Firestore,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyA4QqtNi4r-jgZ4xMsOSIO7BZ8Qlq3zLFY',
  authDomain: 'floor-inventory.firebaseapp.com',
  databaseURL: 'https://floor-inventory-default-rtdb.firebaseio.com',
  projectId: 'floor-inventory',
  storageBucket: 'floor-inventory.firebasestorage.app',
  messagingSenderId: '1034178671495',
  appId: '1:1034178671495:web:24a999fe0cb4bf7747d922',
  measurementId: 'G-GWTJNMPS1M',
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

let db: Firestore;
try {
  db = initializeFirestore(app, {
    experimentalForceLongPolling: true,
    localCache: memoryLocalCache(),
  });
} catch {
  db = getFirestore(app);
}

export { db };
export const productsCol = collection(db, 'products');
export const logsCol = collection(db, 'logs');
export const ordersCol = collection(db, 'orders');
