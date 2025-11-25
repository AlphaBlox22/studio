// IMPORTANT: This file is only used by Server Actions.
// It is not part of the client-side bundle.
import { initializeApp, getApps, App, cert, ServiceAccount } from 'firebase-admin/app';
import { firebaseConfig } from '@/firebase/config';

function getServiceAccount(): ServiceAccount | undefined {
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!serviceAccountJson) {
    // In local development, you may not have the service account env var.
    // The emulator will often work without it.
    if (process.env.NODE_ENV !== 'production') {
      console.warn(
        'FIREBASE_SERVICE_ACCOUNT environment variable not set. ' +
        'This is expected for local development using emulators, ' +
        'but is required for production.'
      );
      return undefined;
    }
    // In production, this is a problem.
    throw new Error('FIREBASE_SERVICE_ACCOUNT environment variable is not set.');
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

  // Conditionally create credentials
  const credential = serviceAccount ? cert(serviceAccount) : undefined;

  const appOptions = {
    databaseURL: `https://${firebaseConfig.projectId}.firebaseio.com`,
    storageBucket: `${firebaseConfig.projectId}.appspot.com`,
    ...(credential && { credential }), // Only add credential if it exists
  };

  return initializeApp(appOptions, 'firebase-admin');
}
