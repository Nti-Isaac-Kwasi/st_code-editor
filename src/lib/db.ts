import { DEFAULT_SETTINGS, EditorSettings, Project } from '../types/studio';

const DB_NAME = 'HTMLStudioDB';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_META = 'meta';
const META_ACTIVE_PROJECT = 'activeProjectId';
const META_SETTINGS = 'settings';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        const store = db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error || new Error('Failed to open IndexedDB.'));
    };
  });

  return dbPromise;
}

function readLocalFallback<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(`html-studio:${key}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeLocalFallback(key: string, value: unknown): void {
  try {
    localStorage.setItem(`html-studio:${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in fallback mode.
  }
}

export async function getAllProjects(): Promise<Project[]> {
  try {
    const db = await openDB();
    return await new Promise<Project[]>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readonly');
      const store = tx.objectStore(STORE_PROJECTS);
      const req = store.getAll();
      req.onsuccess = () => {
        const projects = (req.result as Project[]) || [];
        projects.sort((a, b) => b.updatedAt - a.updatedAt);
        resolve(projects);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    const fallback = readLocalFallback<Project[]>('projects') || [];
    return fallback.sort((a, b) => b.updatedAt - a.updatedAt);
  }
}

export async function saveProject(project: Project): Promise<void> {
  const normalized: Project = { ...project, updatedAt: Date.now() };
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readwrite');
      tx.objectStore(STORE_PROJECTS).put(normalized);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const current = readLocalFallback<Project[]>('projects') || [];
    const idx = current.findIndex((p) => p.id === normalized.id);
    if (idx >= 0) current[idx] = normalized;
    else current.push(normalized);
    writeLocalFallback('projects', current);
  }
}

export async function deleteProjectById(id: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readwrite');
      tx.objectStore(STORE_PROJECTS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const current = readLocalFallback<Project[]>('projects') || [];
    writeLocalFallback('projects', current.filter((p) => p.id !== id));
  }
}

export async function getActiveProjectId(): Promise<string | null> {
  try {
    const db = await openDB();
    return await new Promise<string | null>((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).get(META_ACTIVE_PROJECT);
      req.onsuccess = () => resolve(req.result?.value ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return readLocalFallback<string>(META_ACTIVE_PROJECT);
  }
}

export async function setActiveProjectId(id: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readwrite');
      tx.objectStore(STORE_META).put({ key: META_ACTIVE_PROJECT, value: id });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    writeLocalFallback(META_ACTIVE_PROJECT, id);
  }
}

export async function loadSettings(): Promise<EditorSettings> {
  try {
    const db = await openDB();
    const stored = await new Promise<Partial<EditorSettings> | null>((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).get(META_SETTINGS);
      req.onsuccess = () => resolve(req.result?.value ?? null);
      req.onerror = () => reject(req.error);
    });
    return { ...DEFAULT_SETTINGS, ...(stored || {}) };
  } catch {
    const fallback = readLocalFallback<Partial<EditorSettings>>(META_SETTINGS);
    return { ...DEFAULT_SETTINGS, ...(fallback || {}) };
  }
}

export async function saveSettings(settings: EditorSettings): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readwrite');
      tx.objectStore(STORE_META).put({ key: META_SETTINGS, value: settings });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    writeLocalFallback(META_SETTINGS, settings);
  }
}
