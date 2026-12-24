import React from 'react';
import { motion as Motion } from 'framer-motion';
import { Settings } from 'lucide-react';

export default function SettingsPage() {
  return (
    <Motion.div
      key="settings"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.3 }}
    >
      <header className="app-page-heading"><span className="app-page-heading__eyebrow">YOUR ACCOUNT</span><h2 className="app-page-heading__title">Settings</h2></header>
      <div className="glass p-12 flex flex-col items-center justify-center text-center min-h-[300px]">
        <Settings className="w-12 h-12 text-white/10 mb-4" />
        <p className="text-white/30 text-sm">Settings panel coming soon.</p>
      </div>
    </Motion.div>
  );
}
