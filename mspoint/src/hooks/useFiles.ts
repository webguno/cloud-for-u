import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { UserFile, FileCategory, UploadProgress } from '../types';

const BUCKET = 'user-files';

function getFileCategory(mimeType: string, ext: string): FileCategory {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  if (mimeType === 'application/pdf') return 'pdf';
  if (['doc', 'docx'].includes(ext)) return 'word';
  if (['xls', 'xlsx', 'csv'].includes(ext)) return 'excel';
  if (['ppt', 'pptx'].includes(ext)) return 'powerpoint';
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return 'archive';
  if (['js', 'ts', 'jsx', 'tsx', 'html', 'css', 'json', 'py', 'java', 'cpp', 'c', 'php', 'go', 'rs'].includes(ext)) return 'code';
  return 'other';
}

function formatDisplayName(rawName: string): string {
  // Remove timestamp prefix like "1234567890_filename.jpg"
  return rawName.replace(/^\d+_/, '');
}

export function useFiles(userId: string | undefined) {
  const [files, setFiles] = useState<UserFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);

  const loadFiles = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.storage
        .from(BUCKET)
        .list(`${userId}/`, { sortBy: { column: 'created_at', order: 'desc' } });

      if (error) throw error;

      const mapped: UserFile[] = (data || [])
        .filter(f => f.name !== '.emptyFolderPlaceholder')
        .map(f => {
          const ext = f.name.split('.').pop()?.toLowerCase() || '';
          const mime = f.metadata?.mimetype || '';
          return {
            id: f.id || f.name,
            name: f.name,
            displayName: formatDisplayName(f.name),
            size: f.metadata?.size || 0,
            mimeType: mime,
            extension: ext,
            createdAt: f.created_at || new Date().toISOString(),
            fileType: getFileCategory(mime, ext),
          };
        });

      setFiles(mapped);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const uploadFiles = useCallback(async (fileList: File[]) => {
    if (!userId) return;

    const progressInit: UploadProgress[] = fileList.map(f => ({
      fileName: f.name,
      progress: 0,
      status: 'pending',
    }));
    setUploadProgress(progressInit);

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const path = `${userId}/${Date.now()}_${file.name}`;

      setUploadProgress(prev =>
        prev.map((p, idx) => idx === i ? { ...p, status: 'uploading', progress: 10 } : p)
      );

      const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      });

      setUploadProgress(prev =>
        prev.map((p, idx) =>
          idx === i
            ? { ...p, status: error ? 'error' : 'done', progress: error ? 0 : 100 }
            : p
        )
      );
    }

    await loadFiles();
    setTimeout(() => setUploadProgress([]), 2000);
  }, [userId, loadFiles]);

  const getFileUrl = useCallback(async (filePath: string): Promise<string> => {
    const { data } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(`${userId}/${filePath}`, 3600);
    return data?.signedUrl || '';
  }, [userId]);

  const deleteFile = useCallback(async (fileName: string): Promise<boolean> => {
    if (!userId) return false;
    const { error } = await supabase.storage
      .from(BUCKET)
      .remove([`${userId}/${fileName}`]);
    if (!error) {
      setFiles(prev => prev.filter(f => f.name !== fileName));
      return true;
    }
    return false;
  }, [userId]);

  return { files, loading, uploadProgress, loadFiles, uploadFiles, getFileUrl, deleteFile };
}
