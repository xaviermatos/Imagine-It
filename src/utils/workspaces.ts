import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { AspectRatioType, MediumDefinition, NanoBananaModel } from '../types';

export interface SavedMediumSetting {
  aspectRatio: AspectRatioType;
  vibe: string;
  tagline: string;
}

export interface SavedWorkspace {
  id: string;
  name: string;
  category: string;
  description: string;
  materialsColors: string;
  keyDetails: string;
  model: NanoBananaModel;
  masterPrompt: string;
  selectedMediumIds: string[];
  mediumSettings: Record<string, SavedMediumSetting>;
  customMediums: MediumDefinition[];
  updatedAtMs: number;
  source: 'local' | 'cloud';
}

const LOCAL_WORKSPACES_KEY = 'imagine_it_local_workspaces_v1';
const MAX_LOCAL_WORKSPACES = 12;

const sanitizeWorkspacePayload = (ws: Omit<SavedWorkspace, 'source' | 'updatedAtMs'>) => {
  const safeSelected = ws.selectedMediumIds.slice(0, 20).map((id) => String(id).slice(0, 64));
  const safeCustom = ws.customMediums.slice(0, 10).map((m) => ({
    id: String(m.id).slice(0, 64),
    title: String(m.title).slice(0, 80),
    badge: String(m.badge).slice(0, 40),
    category: m.category,
    iconName: String(m.iconName).slice(0, 32),
    aspectRatio: m.aspectRatio,
    description: String(m.description).slice(0, 300),
    defaultPromptModifier: String(m.defaultPromptModifier).slice(0, 600),
    defaultTagline: String(m.defaultTagline).slice(0, 140),
    vibeOptions: (m.vibeOptions || []).slice(0, 6).map((v) => String(v).slice(0, 60)),
  }));

  const safeMediumSettings: Record<string, SavedMediumSetting> = {};
  const entries = Object.entries(ws.mediumSettings || {}).slice(0, 25);
  for (const [k, v] of entries) {
    safeMediumSettings[String(k).slice(0, 64)] = {
      aspectRatio: v.aspectRatio,
      vibe: String(v.vibe || 'Default').slice(0, 80),
      tagline: String(v.tagline || '').slice(0, 140),
    };
  }

  const safeId = ws.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128) || `ws_${Date.now()}`;

  return {
    id: safeId,
    name: ws.name.trim().slice(0, 120),
    category: ws.category.trim().slice(0, 80),
    description: ws.description.trim().slice(0, 1200),
    materialsColors: ws.materialsColors.trim().slice(0, 400),
    keyDetails: ws.keyDetails.trim().slice(0, 400),
    model: ws.model,
    masterPrompt: (ws.masterPrompt || '').slice(0, 3000),
    selectedMediumIds: safeSelected,
    mediumSettings: safeMediumSettings,
    customMediums: safeCustom,
  };
};

// --- Local Storage Guest Persistence ---

export function getLocalWorkspaces(): SavedWorkspace[] {
  try {
    const raw = localStorage.getItem(LOCAL_WORKSPACES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.id === 'string' && typeof item.name === 'string')
      .map((item) => ({ ...item, source: 'local' as const }))
      .sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
  } catch {
    return [];
  }
}

export function saveLocalWorkspace(ws: Omit<SavedWorkspace, 'source' | 'updatedAtMs'>): SavedWorkspace {
  const clean = sanitizeWorkspacePayload(ws);
  const nextItem: SavedWorkspace = {
    ...clean,
    updatedAtMs: Date.now(),
    source: 'local',
  };
  const existing = getLocalWorkspaces().filter((item) => item.id !== clean.id);
  const updated = [nextItem, ...existing].slice(0, MAX_LOCAL_WORKSPACES);
  localStorage.setItem(LOCAL_WORKSPACES_KEY, JSON.stringify(updated));
  return nextItem;
}

export function deleteLocalWorkspace(id: string): void {
  const updated = getLocalWorkspaces().filter((item) => item.id !== id);
  localStorage.setItem(LOCAL_WORKSPACES_KEY, JSON.stringify(updated));
}

export function clearLocalWorkspaces(): void {
  localStorage.removeItem(LOCAL_WORKSPACES_KEY);
}

// --- Cloud Firestore Persistence (/users/{userId}/workspaces/{workspaceId}) ---

export async function loadCloudWorkspaces(userId: string): Promise<SavedWorkspace[]> {
  const path = `users/${userId}/workspaces`;
  try {
    const q = query(
      collection(db, 'users', userId, 'workspaces'),
      where('userId', '==', userId),
      limit(25)
    );
    const snapshot = await getDocs(q);
    const list: SavedWorkspace[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const updatedAt = data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : Date.now();
      list.push({
        id: docSnap.id,
        name: data.name || 'Untitled Product',
        category: data.category || '',
        description: data.description || '',
        materialsColors: data.materialsColors || '',
        keyDetails: data.keyDetails || '',
        model: data.model || 'gemini-3.1-flash-lite-image',
        masterPrompt: data.masterPrompt || '',
        selectedMediumIds: Array.isArray(data.selectedMediumIds) ? data.selectedMediumIds : [],
        mediumSettings: data.mediumSettings || {},
        customMediums: Array.isArray(data.customMediums) ? data.customMediums : [],
        updatedAtMs: updatedAt,
        source: 'cloud',
      });
    });
    return list.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
    return [];
  }
}

export async function saveCloudWorkspace(
  userId: string,
  ws: Omit<SavedWorkspace, 'source' | 'updatedAtMs'>
): Promise<SavedWorkspace> {
  const clean = sanitizeWorkspacePayload(ws);
  const path = `users/${userId}/workspaces/${clean.id}`;
  try {
    const docRef = doc(db, 'users', userId, 'workspaces', clean.id);
    const existingSnap = await getDoc(docRef);

    if (existingSnap.exists()) {
      await updateDoc(docRef, {
        name: clean.name,
        category: clean.category,
        description: clean.description,
        materialsColors: clean.materialsColors,
        keyDetails: clean.keyDetails,
        model: clean.model,
        masterPrompt: clean.masterPrompt,
        selectedMediumIds: clean.selectedMediumIds,
        mediumSettings: clean.mediumSettings,
        customMediums: clean.customMediums,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        userId,
        name: clean.name,
        category: clean.category,
        description: clean.description,
        materialsColors: clean.materialsColors,
        keyDetails: clean.keyDetails,
        model: clean.model,
        masterPrompt: clean.masterPrompt,
        selectedMediumIds: clean.selectedMediumIds,
        mediumSettings: clean.mediumSettings,
        customMediums: clean.customMediums,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    return {
      ...clean,
      updatedAtMs: Date.now(),
      source: 'cloud',
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
    throw err;
  }
}

export async function deleteCloudWorkspace(userId: string, workspaceId: string): Promise<void> {
  const safeId = workspaceId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `users/${userId}/workspaces/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'workspaces', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
    throw err;
  }
}

export async function transferLocalWorkspacesToCloud(userId: string): Promise<number> {
  const locals = getLocalWorkspaces();
  if (locals.length === 0) return 0;
  let transferred = 0;
  for (const item of locals) {
    await saveCloudWorkspace(userId, item);
    transferred += 1;
  }
  clearLocalWorkspaces();
  return transferred;
}
