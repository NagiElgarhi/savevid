
export type SyncStatus = 'local' | 'syncing' | 'synced' | 'error';

export interface GoogleUserProfile {
  name: string;
  email: string;
  picture: string;
}

export interface VideoClip {
  id: string;
  serialNumber: string;
  name: string;
  thumbnailDataUrl: string;
  duration: number;
  uploadDate: string;
  description: string;
  notes: string;
  syncStatus: SyncStatus;
  driveId?: string;
}

export interface Project {
  id: string;
  name: string;
  videos: VideoClip[];
}

export type ViewMode = 'table' | 'grid';