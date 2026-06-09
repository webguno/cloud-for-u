import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, Download, Trash2 } from 'lucide-react';
import type { UserFile } from '../types';
import { getFileIconInfo, formatFileSize, formatDate } from '../lib/fileUtils';

interface FileCardProps {
  file: UserFile;
  onView: (file: UserFile) => void;
  onDownload: (file: UserFile) => void;
  onDelete: (file: UserFile) => void;
}

export const FileCard: React.FC<FileCardProps> = ({ file, onView, onDownload, onDelete }) => {
  const [imgError, setImgError] = useState(false);
  const iconInfo = getFileIconInfo(file.fileType);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className="bg-white rounded-2xl shadow-card overflow-hidden border border-gray-100 flex flex-col"
    >
      {/* Thumbnail */}
      <div
        className="relative cursor-pointer group"
        style={{ backgroundColor: iconInfo.bgColor, minHeight: '120px' }}
        onClick={() => onView(file)}
      >
        {file.fileType === 'image' && file.url && !imgError ? (
          <img
            src={file.url}
            alt={file.displayName}
            className="w-full h-full object-cover"
            style={{ maxHeight: '140px', minHeight: '120px' }}
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex items-center justify-center h-full" style={{ minHeight: '120px' }}>
            <span className="text-5xl" role="img" aria-label={iconInfo.label}>
              {iconInfo.emoji}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-t-2xl" />
        {/* Type badge */}
        <span
          className="absolute top-2 right-2 text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide"
          style={{ backgroundColor: iconInfo.bgColor, color: iconInfo.color, border: `1px solid ${iconInfo.color}30` }}
        >
          {file.extension || iconInfo.label}
        </span>
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-0.5 flex-1">
        <p
          className="text-sm font-semibold text-gray-800 truncate"
          title={file.displayName}
        >
          {file.displayName}
        </p>
        <p className="text-xs text-gray-400">
          {formatFileSize(file.size)} · {formatDate(file.createdAt)}
        </p>
      </div>

      {/* Action buttons */}
      <div className="flex border-t border-gray-100">
        {[
          { icon: Eye, label: 'View', action: () => onView(file), color: 'text-blue-500 hover:bg-blue-50' },
          { icon: Download, label: 'Download', action: () => onDownload(file), color: 'text-emerald-500 hover:bg-emerald-50' },
          { icon: Trash2, label: 'Delete', action: () => onDelete(file), color: 'text-red-400 hover:bg-red-50' },
        ].map(({ icon: Icon, label, action, color }) => (
          <button
            key={label}
            onClick={action}
            title={label}
            className={`flex-1 py-2.5 flex items-center justify-center transition-colors ${color}`}
          >
            <Icon size={16} />
          </button>
        ))}
      </div>
    </motion.div>
  );
};
