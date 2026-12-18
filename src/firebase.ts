import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, addDoc, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, (firebaseConfig as any).firestoreDatabaseId);
export const auth = getAuth(app);

// Test connection on boot
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Firebase client is offline or unconfigured.");
    }
  }
}
testConnection();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function getOrCreateSessionId(): string {
  let sessionId = sessionStorage.getItem('imagine_it_session_id');
  if (!sessionId) {
    sessionId = 'sess_' + Math.random().toString(36).substring(2, 15) + '_' + Date.now();
    sessionStorage.setItem('imagine_it_session_id', sessionId);
  }
  return sessionId;
}

export async function logVisitorSession() {
  const sessionId = getOrCreateSessionId();
  const trackedKey = 'imagine_it_visitor_logged_' + sessionId;
  if (sessionStorage.getItem(trackedKey)) return;

  try {
    await addDoc(collection(db, 'analytics_events'), {
      sessionId,
      eventType: 'visitor_session',
      timestamp: Date.now(),
      metadata: JSON.stringify({ userAgent: navigator.userAgent.slice(0, 500), screenWidth: window.innerWidth }).slice(0, 1000)
    });
    sessionStorage.setItem(trackedKey, 'true');
  } catch (err) {
    console.error('Failed to log visitor session:', err);
  }
}

export async function logAppAction(actionName: string, metadataObj?: Record<string, any>) {
  const sessionId = getOrCreateSessionId();
  try {
    await addDoc(collection(db, 'analytics_events'), {
      sessionId,
      eventType: 'app_action',
      actionName: actionName.slice(0, 64),
      timestamp: Date.now(),
      metadata: metadataObj ? JSON.stringify(metadataObj).slice(0, 1000) : ''
    });
  } catch (err) {
    console.error('Failed to log app action:', err);
  }
}
