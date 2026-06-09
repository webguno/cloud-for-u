import type { FileCategory } from '../types';

export interface FileIconInfo {
  emoji: string;
  color: string;
  bgColor: string;
  label: string;
}

export function getFileIconInfo(category: FileCategory): FileIconInfo {
  switch (category) {
    case 'image':     return { emoji: '🖼️', color: '#8b5cf6', bgColor: '#f3e8ff', label: 'Image' };
    case 'pdf':       return { emoji: '📄', color: '#ef4444', bgColor: '#fee2e2', label: 'PDF' };
    case 'word':      return { emoji: '📝', color: '#3b82f6', bgColor: '#dbeafe', label: 'Document' };
    case 'excel':     return { emoji: '📊', color: '#10b981', bgColor: '#d1fae5', label: 'Spreadsheet' };
    case 'powerpoint':return { emoji: '📋', color: '#f97316', bgColor: '#ffedd5', label: 'Presentation' };
    case 'archive':   return { emoji: '🗜️', color: '#78716c', bgColor: '#f5f5f4', label: 'Archive' };
    case 'video':     return { emoji: '🎬', color: '#ec4899', bgColor: '#fce7f3', label: 'Video' };
    case 'audio':     return { emoji: '🎵', color: '#06b6d4', bgColor: '#cffafe', label: 'Audio' };
    case 'code':      return { emoji: '💻', color: '#64748b', bgColor: '#f1f5f9', label: 'Code' };
    default:          return { emoji: '📁', color: '#6b7280', bgColor: '#f3f4f6', label: 'File' };
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
