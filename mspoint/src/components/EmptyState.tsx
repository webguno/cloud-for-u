import React from 'react';
import { motion } from 'framer-motion';

interface EmptyStateProps {
  onUpload: () => void;
  isFiltered?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ onUpload, isFiltered }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col items-center justify-center py-20 px-6 text-center"
  >
    <div className="text-7xl mb-5">{isFiltered ? '🔍' : '📂'}</div>
    <h3 className="text-xl font-bold text-gray-800 mb-2">
      {isFiltered ? 'No results found' : 'No files yet'}
    </h3>
    <p className="text-gray-400 text-sm mb-6 max-w-[220px]">
      {isFiltered
        ? 'Try a different search or filter'
        : 'Upload your first file to get started. Your files are private and secure.'}
    </p>
    {!isFiltered && (
      <button
        onClick={onUpload}
        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-2xl font-semibold text-sm shadow-md hover:from-blue-700 hover:to-blue-800 transition-all active:scale-[0.97]"
      >
        Upload First File
      </button>
    )}
  </motion.div>
);
