import React from 'react';
import { motion } from 'framer-motion';

export const SplashScreen: React.FC = () => (
  <div className="fixed inset-0 bg-gradient-to-br from-blue-600 to-blue-800 flex flex-col items-center justify-center z-50">
    <motion.div
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="flex flex-col items-center gap-4"
    >
      <div className="w-24 h-24 bg-white rounded-3xl shadow-2xl flex items-center justify-center text-5xl">
        🗂️
      </div>
      <h1 className="text-white text-3xl font-bold tracking-tight">MS Point</h1>
      <p className="text-blue-200 text-sm">Your personal file cloud</p>
    </motion.div>
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4 }}
      className="absolute bottom-16 flex gap-2"
    >
      {[0, 1, 2].map(i => (
        <motion.div
          key={i}
          className="w-2 h-2 rounded-full bg-white/60"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </motion.div>
  </div>
);
