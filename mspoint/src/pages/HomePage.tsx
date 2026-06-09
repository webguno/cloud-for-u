import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Search, Plus, X, FolderOpen, Grid, List, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useFiles } from '../hooks/useFiles';
import { FileCard } from '../components/FileCard';
import { UploadModal } from '../components/UploadModal';
import { PreviewModal } from '../components/PreviewModal';
import { DeleteDialog } from '../components/DeleteDialog';
import { EmptyState } from '../components/EmptyState';
import type { UserFile, FileCategory } from '../types';

const CATEGORIES: { label: string; value: FileCategory | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: '🖼️ Images', value: 'image' },
  { label: '📄 PDF', value: 'pdf' },
  { label: '📝 Docs', value: 'word' },
  { label: '📊 Sheets', value: 'excel' },
  { label: '🎬 Videos', value: 'video' },
  { label: '🎵 Audio', value: 'audio' },
  { label: '🗜️ Archives', value: 'archive' },
  { label: '💻 Code', value: 'code' },
  { label: '📁 Other', value: 'other' },
];

export const HomePage: React.FC = () => {
  const { user, signOut } = useAuth();
  const { showToast } = useToast();
  const { files, loading, uploadProgress, loadFiles, uploadFiles, getFileUrl, deleteFile } = useFiles(user?.id);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<UserFile | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserFile | null>(null);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<FileCategory | 'all'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [loadingUrls, setLoadingUrls] = useState<Record<string, string>>({});
  const [showSearch, setShowSearch] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  // Preload thumbnails for images
  useEffect(() => {
    const imageFiles = files.filter(f => f.fileType === 'image');
    imageFiles.forEach(async (f) => {
      if (!loadingUrls[f.id]) {
        const url = await getFileUrl(f.name);
        setLoadingUrls(prev => ({ ...prev, [f.id]: url }));
      }
    });
  }, [files]);

  const filesWithUrls = useMemo(() =>
    files.map(f => ({ ...f, url: loadingUrls[f.id] || f.url })),
    [files, loadingUrls]
  );

  const filteredFiles = useMemo(() => {
    return filesWithUrls
      .filter(f => activeCategory === 'all' || f.fileType === activeCategory)
      .filter(f => !search || f.displayName.toLowerCase().includes(search.toLowerCase()));
  }, [filesWithUrls, activeCategory, search]);

  const handleView = async (file: UserFile) => {
    if (!file.url) {
      const url = await getFileUrl(file.name);
      setPreviewFile({ ...file, url });
    } else {
      setPreviewFile(file);
    }
  };

  const handleDownload = async (file: UserFile) => {
    let url = file.url;
    if (!url) url = await getFileUrl(file.name);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.displayName;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(`Downloading ${file.displayName}`, 'success');
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    const ok = await deleteFile(deleteTarget.name);
    if (ok) {
      showToast('File deleted successfully', 'success');
    } else {
      showToast('Failed to delete file', 'error');
    }
    setDeleteTarget(null);
  };

  const handleLogout = async () => {
    await signOut();
    showToast('Logged out successfully', 'info');
  };

  const username = user?.user_metadata?.username || user?.email?.split('@')[0] || 'User';
  const totalSize = files.reduce((sum, f) => sum + f.size, 0);
  const formatTotalSize = (b: number) => b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`;

  return (
    <div className="flex flex-col h-screen bg-gray-50 max-w-2xl mx-auto">
      {/* Top App Bar */}
      <header className="bg-white border-b border-gray-100 shadow-sm px-4 pt-safe-top sticky top-0 z-30">
        <div className="flex items-center gap-3 py-3.5">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center text-xl shrink-0">
            🗂️
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-gray-900 text-base leading-tight">MS Point</h1>
            <p className="text-xs text-gray-400 truncate">
              {files.length} files · {formatTotalSize(totalSize)}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowSearch(s => !s)}
              className={`p-2.5 rounded-xl transition-colors ${showSearch ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100 text-gray-600'}`}
            >
              <Search size={18} />
            </button>
            <button
              onClick={() => setViewMode(v => v === 'grid' ? 'list' : 'grid')}
              className="p-2.5 rounded-xl hover:bg-gray-100 text-gray-600 transition-colors"
            >
              {viewMode === 'grid' ? <List size={18} /> : <Grid size={18} />}
            </button>
            <button
              onClick={() => loadFiles()}
              className="p-2.5 rounded-xl hover:bg-gray-100 text-gray-600 transition-colors"
            >
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={() => setShowLogoutConfirm(true)}
              className="p-2.5 rounded-xl hover:bg-gray-100 text-gray-600 transition-colors"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>

        {/* Search bar */}
        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="relative pb-3">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  autoFocus
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search files..."
                  className="w-full pl-9 pr-9 py-2.5 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {search && (
                  <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                    <X size={15} className="text-gray-400" />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
          {CATEGORIES.filter(c => c.value === 'all' || files.some(f => f.fileType === c.value)).map(cat => (
            <button
              key={cat.value}
              onClick={() => setActiveCategory(cat.value)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeCategory === cat.value
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </header>

      {/* Welcome banner (only when no files) */}
      {files.length === 0 && !loading && (
        <div className="mx-4 mt-4 p-4 bg-gradient-to-r from-blue-500 to-blue-700 rounded-2xl text-white">
          <p className="font-bold text-base">Welcome, {username}! 👋</p>
          <p className="text-blue-100 text-sm mt-0.5">Start by uploading your first file.</p>
        </div>
      )}

      {/* File grid */}
      <main className="flex-1 overflow-y-auto px-4 py-4">
        {loading && files.length === 0 ? (
          <div className={`grid gap-3 ${viewMode === 'grid' ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1'}`}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl h-48 animate-pulse" />
            ))}
          </div>
        ) : filteredFiles.length === 0 ? (
          <EmptyState
            isFiltered={search.length > 0 || activeCategory !== 'all'}
            onUpload={() => setUploadOpen(true)}
          />
        ) : (
          <motion.div
            layout
            className={`grid gap-3 ${viewMode === 'grid' ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1'}`}
          >
            <AnimatePresence>
              {filteredFiles.map(file => (
                <FileCard
                  key={file.id}
                  file={file}
                  onView={handleView}
                  onDownload={handleDownload}
                  onDelete={f => setDeleteTarget(f)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </main>

      {/* FAB */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setUploadOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full shadow-fab text-white flex items-center justify-center z-30"
      >
        <Plus size={26} strokeWidth={2.5} />
      </motion.button>

      {/* Modals */}
      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUpload={uploadFiles}
        uploadProgress={uploadProgress}
      />
      <PreviewModal
        file={previewFile}
        open={!!previewFile}
        onClose={() => setPreviewFile(null)}
        onDownload={handleDownload}
      />
      <DeleteDialog
        open={!!deleteTarget}
        fileName={deleteTarget?.displayName || ''}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Logout confirm */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowLogoutConfirm(false)}
              className="fixed inset-0 bg-black/40 z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }}
              className="fixed inset-x-6 top-1/2 -translate-y-1/2 bg-white rounded-3xl p-6 z-50 shadow-2xl max-w-sm mx-auto"
            >
              <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl">
                👋
              </div>
              <h3 className="text-lg font-bold text-gray-900 text-center mb-2">Logout?</h3>
              <p className="text-sm text-gray-400 text-center mb-6">You'll need to login again to access your files.</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 py-3 rounded-2xl border border-gray-200 text-gray-700 font-semibold text-sm hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLogout}
                  className="flex-1 py-3 rounded-2xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                  <LogOut size={16} /> Logout
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Footer */}
      <div className="bg-white border-t border-gray-100 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600">
            {username[0].toUpperCase()}
          </div>
          <span className="text-xs text-gray-500 font-medium truncate max-w-[120px]">{username}</span>
        </div>
        <div className="flex items-center gap-1 text-gray-400">
          <FolderOpen size={13} />
          <span className="text-xs">{files.length} files</span>
        </div>
      </div>
    </div>
  );
};
