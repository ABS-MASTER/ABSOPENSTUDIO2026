import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

// Firebase 설정값을 실제 프로젝트 값으로 반영했습니다.
// GitHub/Vercel에 그대로 올려도 실행되도록 기본값을 넣어두었고,
// 나중에 Vercel 환경변수를 등록하면 환경변수 값이 우선 적용됩니다.
const fallbackFirebaseConfig = {
  apiKey: 'AIzaSyCygZwAaeDqXHdKo5lteN4R7dx9E1k63So',
  authDomain: 'absopenstudio.firebaseapp.com',
  databaseURL: 'https://absopenstudio-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'absopenstudio',
  storageBucket: 'absopenstudio.firebasestorage.app',
  messagingSenderId: '815314344173',
  appId: '1:815314344173:web:302823171d1d92e32914e4'
};

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || fallbackFirebaseConfig.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || fallbackFirebaseConfig.authDomain,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || fallbackFirebaseConfig.databaseURL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || fallbackFirebaseConfig.projectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || fallbackFirebaseConfig.storageBucket,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || fallbackFirebaseConfig.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || fallbackFirebaseConfig.appId
};

const requiredKeys = ['apiKey', 'authDomain', 'databaseURL', 'projectId', 'appId'];
export const missingFirebaseKeys = requiredKeys.filter((key) => !firebaseConfig[key]);

let app = null;
let db = null;

if (missingFirebaseKeys.length === 0) {
  app = initializeApp(firebaseConfig);
  db = getDatabase(app);
}

export { app, db };
