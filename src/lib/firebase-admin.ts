
// IMPORTANT: This file is only used by Server Actions.
// It is not part of the client-side bundle.
import { initializeApp, getApps, App, cert, ServiceAccount } from 'firebase-admin/app';
import { firebaseConfig } from '@/firebase/config';

function getServiceAccount(): ServiceAccount | undefined {
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!serviceAccountJson) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn(
        'FIREBASE_SERVICE_ACCOUNT environment variable not set. ' +
        'This is expected for local development. The SDK will attempt to use ' +
        'Application Default Credentials.'
      );
    }
    return undefined;
  }
  try {
    return JSON.parse(serviceAccountJson);
  } catch (e) {
    console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT JSON:', e);
    throw new Error('Invalid FIREBASE_SERVICE_ACCOUNT environment variable.');
  }
}

export async function initializeAdminApp(): Promise<App> {
  const adminApps = getApps().filter(app => app.name === 'firebase-admin');
  if (adminApps.length > 0) {
    return adminApps[0];
  }

  const serviceAccount = getServiceAccount();

  return initializeApp({
    databaseURL: `https://${firebaseConfig.projectId}.firebaseio.com`,
    storageBucket: `${firebaseConfig.projectId}.appspot.com`,
    // If serviceAccount is provided, use it. Otherwise, let the SDK
    // use Application Default Credentials.
    ...(serviceAccount && { credential: cert(serviceAccount) }),
  }, 'firebase-admin');
}
