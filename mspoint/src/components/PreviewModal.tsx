import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, ExternalLink } from 'lucide-react';
import type { UserFile } from '../types';
import { getFileIconInfo, formatFileSize } from '../lib/fileUtils';

interface PreviewModalProps {
  file: UserFile | null;
  open: boolean;
  onClose: () => void;
  onDownload: (file: UserFile) => void;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({ file, open, onClose, onDownload }) => {
  if (!file) return null;
  const iconInfo = getFileIconInfo(file.fileType);

  const renderContent = () => {
    if (file.fileType === 'image' && file.url) {
      return (
        <img
          src={file.url}
          alt={file.displayName}
          className="max-w-full max-h-[60vh] object-contain rounded-2xl shadow-lg mx-auto block"
        />
      );
    }
    if (file.fileType === 'video' && file.url) {
      return (
        <video
          src={file.url}
          controls
          className="max-w-full max-h-[60vh] rounded-2xl mx-auto block"
        />
      );
    }
    if (file.fileType === 'audio' && file.url) {
      return (
        <div className="flex flex-col items-center gap-4 py-8">
          <span className="text-8xl">🎵</span>
          <audio src={file.url} controls className="w-full" />
        </div>
      );
    }
    return (
      <div className="flex flex-col items-center gap-4 py-10">
        <div
          className="w-24 h-24 rounded-3xl flex items-center justify-center text-5xl shadow-card"
          style={{ backgroundColor: iconInfo.bgColor }}
        >
          {iconInfo.emoji}
        </div>
        <p className="text-gray-500 text-sm text-center max-w-[200px]">
          Preview not available for this file type.<br />Download to open it.
        </p>
        {file.url && (
          <a
            href={file.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors"
          >
            <ExternalLink size={14} /> Open in new tab
          </a>
        )}
      </div>
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 bg-white rounded-3xl shadow-2xl z-50 overflow-hidden"
            style={{ maxHeight: '85vh', maxWidth: '600px', margin: '0 auto' }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-xl shrink-0"
                style={{ backgroundColor: iconInfo.bgColor }}
              >
                {iconInfo.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 truncate text-sm">{file.displayName}</p>
                <p className="text-xs text-gray-400">{formatFileSize(file.size)}</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors shrink-0"
              >
                <X size={18} className="text-gray-500" />
              </button>
            </div>

            {/* Content */}
            <div className="px-5 py-4 overflow-y-auto" style={{ maxHeight: 'calc(85vh - 130px)' }}>
              {renderContent()}
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-gray-100">
              <button
                onClick={() => onDownload(file)}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 hover:from-blue-700 hover:to-blue-800 transition-all"
              >
                <Download size={16} />
                Download File
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
