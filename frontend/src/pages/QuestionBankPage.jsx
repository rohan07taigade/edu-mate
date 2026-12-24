import React from 'react';
import { motion as Motion } from 'framer-motion';
import { Database } from 'lucide-react';

export default function QuestionBankPage() {
  return (
    <Motion.div
      key="bank"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.3 }}
    >
      <header className="app-page-heading"><span className="app-page-heading__eyebrow">TEACHING RESOURCES</span><h2 className="app-page-heading__title">Question Bank</h2></header>
      <div className="glass p-12 flex flex-col items-center justify-center text-center min-h-[300px]">
        <Database className="w-12 h-12 text-white/10 mb-4" />
        <p className="text-white/30 text-sm">Question Bank coming soon.</p>
      </div>
    </Motion.div>
  );
}
