import { openDB, IDBPDatabase } from 'https://esm.sh/idb@8';
import type { Project } from './types';

const DB_NAME = 'VideoPortfolioDB';
const DB_VERSION = 2; 
const VIDEO_STORE_NAME = 'videos';
const PROJECT_STORE_NAME = 'projects';
const SETTINGS_STORE_NAME = 'settings';

let dbPromise: Promise<IDBPDatabase> | null = null;

const initDB = () => {
  if (dbPromise) return dbPromise;
  dbPromise = openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(VIDEO_STORE_NAME)) {
        db.createObjectStore(VIDEO_STORE_NAME);
      }
      if (!db.objectStoreNames.contains(PROJECT_STORE_NAME)) {
        db.createObjectStore(PROJECT_STORE_NAME);
      }
      if (!db.objectStoreNames.contains(SETTINGS_STORE_NAME)) {
        db.createObjectStore(SETTINGS_STORE_NAME);
      }
    },
  });
  return dbPromise;
};

// Video Clip Functions
export const addVideo = async (id: string, file: File): Promise<void> => {
  const db = await initDB();
  await db.put(VIDEO_STORE_NAME, file, id);
};

export const getVideo = async (id: string): Promise<File | undefined> => {
  const db = await initDB();
  return db.get(VIDEO_STORE_NAME, id);
};

export const deleteVideo = async (id: string): Promise<void> => {
  const db = await initDB();
  await db.delete(VIDEO_STORE_NAME, id);
};

export const deleteProjectVideos = async (videoIds: string[]): Promise<void> => {
    const db = await initDB();
    const tx = db.transaction(VIDEO_STORE_NAME, 'readwrite');
    await Promise.all([...videoIds.map(id => tx.store.delete(id)), tx.done]);
};

// Project Functions
export const getProjects = async (): Promise<Project[]> => {
    const db = await initDB();
    return (await db.get(PROJECT_STORE_NAME, 'all_projects')) || [];
}

export const saveProjects = async (projects: Project[]): Promise<void> => {
    const db = await initDB();
    await db.put(PROJECT_STORE_NAME, projects, 'all_projects');
}

// Settings Functions
export const getSetting = async (key: string): Promise<any> => {
    const db = await initDB();
    return db.get(SETTINGS_STORE_NAME, key);
}

export const setSetting = async (key: string, value: any): Promise<void> => {
    const db = await initDB();
    await db.put(SETTINGS_STORE_NAME, value, key);
}

// Global DB Functions
export const clearAllData = async (): Promise<void> => {
    localStorage.clear(); // Clear any old remnants
    const db = await initDB();
    await db.clear(VIDEO_STORE_NAME);
    await db.clear(PROJECT_STORE_NAME);
    await db.clear(SETTINGS_STORE_NAME);
    window.location.reload();
};