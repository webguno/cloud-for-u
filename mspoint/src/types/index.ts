export interface UserFile {
  id: string;
  name: string;
  displayName: string;
  size: number;
  mimeType: string;
  extension: string;
  url?: string;
  createdAt: string;
  fileType: FileCategory;
}

export type FileCategory =
  | 'image'
  | 'pdf'
  | 'word'
  | 'excel'
  | 'powerpoint'
  | 'archive'
  | 'code'
  | 'video'
  | 'audio'
  | 'other';

export interface AuthUser {
  id: string;
  email: string;
  username?: string;
}

export interface UploadProgress {
  fileName: string;
  progress: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
