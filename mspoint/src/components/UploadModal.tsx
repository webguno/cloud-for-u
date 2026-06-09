import React, { useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UploadCloud, FileCheck, AlertTriangle } from 'lucide-react';
import type { UploadProgress } from '../types';
import { formatFileSize } from '../lib/fileUtils';

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
  onUpload: (files: File[]) => Promise<void>;
  uploadProgress: UploadProgress[];
}

export const UploadModal: React.FC<UploadModalProps> = ({ open, onClose, onUpload, uploadProgress }) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | File[]) => {
    const arr = Array.from(files);
    const valid = arr.filter(f => f.size <= 50 * 1024 * 1024); // 50MB limit
    setSelectedFiles(valid);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  }, []);

  const handleUpload = async () => {
    if (!selectedFiles.length) return;
    setUploading(true);
    await onUpload(selectedFiles);
    setUploading(false);
    setSelectedFiles([]);
    onClose();
  };

  const handleClose = () => {
    if (uploading) return;
    setSelectedFiles([]);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 400, damping: 40 }}
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 shadow-2xl"
            style={{ maxHeight: '90vh' }}
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 bg-gray-300 rounded-full" />
            </div>

            <div className="px-5 pb-8 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 32px)' }}>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-gray-900">Upload Files</h2>
                {!uploading && (
                  <button onClick={handleClose} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                    <X size={20} className="text-gray-500" />
                  </button>
                )}
              </div>

              {/* Drop zone */}
              <div
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                  dragging
                    ? 'border-blue-500 bg-blue-50 scale-[1.01]'
                    : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50/50'
                }`}
              >
                <UploadCloud size={40} className="mx-auto mb-3 text-blue-400" />
                <p className="font-semibold text-gray-700">Drop files here or tap to browse</p>
                <p className="text-xs text-gray-400 mt-1">Any file type · Max 50MB per file</p>
                <input
                  ref={inputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={e => e.target.files && handleFiles(e.target.files)}
                />
              </div>

              {/* Selected files */}
              {selectedFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    {selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''} selected
                  </p>
                  {selectedFiles.map((f, i) => {
                    const prog = uploadProgress[i];
                    return (
                      <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl">
                        <div className="text-2xl shrink-0">📄</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">{f.name}</p>
                          <p className="text-xs text-gray-400">{formatFileSize(f.size)}</p>
                          {prog && prog.status === 'uploading' && (
                            <div className="mt-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <motion.div
                                className="h-full bg-blue-500 rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${prog.progress}%` }}
                                transition={{ duration: 0.3 }}
                              />
                            </div>
                          )}
                        </div>
                        {prog?.status === 'done' && <FileCheck size={16} className="text-emerald-500 shrink-0" />}
                        {prog?.status === 'error' && <AlertTriangle size={16} className="text-red-500 shrink-0" />}
                        {!uploading && (
                          <button
                            onClick={() => setSelectedFiles(prev => prev.filter((_, idx) => idx !== i))}
                            className="p-1 rounded-full hover:bg-gray-200 transition-colors"
                          >
                            <X size={14} className="text-gray-400" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Upload button */}
              <button
                onClick={handleUpload}
                disabled={!selectedFiles.length || uploading}
                className="w-full mt-5 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-2xl font-bold text-base shadow-md hover:from-blue-700 hover:to-blue-800 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                    />
                    Uploading...
                  </>
                ) : (
                  <>
                    <UploadCloud size={20} />
                    Upload {selectedFiles.length > 0 ? `${selectedFiles.length} File${selectedFiles.length > 1 ? 's' : ''}` : ''}
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
