import React from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { SPRING_DEFAULT } from '../utils/springs';

interface NotFoundPageProps {
  onReturnHome: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onReturnHome }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING_DEFAULT}
      className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-16"
    >
      <div className="w-16 h-16 rounded-2xl glass-surface flex items-center justify-center text-gh-accent-fg mb-6">
        <ShieldAlert className="w-8 h-8 text-gh-accent-fg" />
      </div>

      <span className="font-mono text-xs font-semibold px-3 py-1 rounded-full bg-gh-accent-subtle text-gh-accent-fg border border-gh-accent-emphasis/30 mb-3 tabular-nums">
        HTTP 404 · Resource Not Located
      </span>

      <h1 className="text-3xl sm:text-4xl font-bold text-[#f5f5f7] type-display mb-3">
        Repository or View Not Found
      </h1>

      <p className="text-sm text-[#a1a8b3] max-w-md mb-8 leading-relaxed">
        The repository report, alert deep link, or navigation target you requested does not exist or has been disconnected.
      </p>

      <div className="flex items-center space-x-3">
        <button
          onClick={onReturnHome}
          className="inline-flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold rounded-xl bg-[#0a84ff] hover:bg-[#3399ff] text-white transition-colors shadow-md tap-feedback"
        >
          <Home className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </button>
        <button
          onClick={() => window.history.back()}
          className="inline-flex items-center space-x-1.5 px-4 py-2.5 text-xs font-medium rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.1] text-[#f5f5f7] transition-colors tap-feedback"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Go Back</span>
        </button>
      </div>
    </motion.div>
  );
};
