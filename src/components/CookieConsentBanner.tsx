import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, PanInfo } from 'motion/react';
import { Cookie, ShieldCheck, Check } from 'lucide-react';
import { SPRING_SHEET, projectMomentum } from '../utils/springs';

interface CookieConsentBannerProps {
  onOpenPrivacy: () => void;
}

const STORAGE_KEY_CONSENT = 'repo_pulse_cookie_consent';

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({ onOpenPrivacy }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem(STORAGE_KEY_CONSENT);
      if (!consent) {
        const timer = setTimeout(() => setIsVisible(true), 600);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleConsent = (level: 'all' | 'essential') => {
    try {
      localStorage.setItem(STORAGE_KEY_CONSENT, JSON.stringify({ level, timestamp: new Date().toISOString() }));
    } catch {
      // ignore
    }
    setIsVisible(false);
  };

  // Momentum-aware drag-to-dismiss gesture
  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const projectedY = info.offset.y + projectMomentum(info.velocity.y, 0.99);
    if (projectedY > 60) {
      handleConsent('essential');
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          role="region"
          aria-label="Cookie and Storage Consent"
          initial={{ opacity: 0, y: 32, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 36, scale: 0.96 }}
          transition={SPRING_SHEET}
          drag="y"
          dragConstraints={{ top: 0, bottom: 140 }}
          dragElastic={{ top: 0.15, bottom: 0.5 }}
          onDragEnd={handleDragEnd}
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-40 p-4 rounded-2xl glass-sheet cursor-grab active:cursor-grabbing"
        >
          {/* Subtle drag indicator */}
          <div className="w-8 h-1 rounded-full bg-white/20 mx-auto mb-3 sm:hidden" />

          <div className="flex items-start space-x-3">
            <div className="p-2 rounded-xl bg-white/[0.06] border border-white/[0.1] text-gh-warning-fg flex-shrink-0 mt-0.5">
              <Cookie className="w-4 h-4" />
            </div>
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center space-x-1.5">
                <h4 className="text-xs font-semibold text-[#f5f5f7]">Essential Storage &amp; Privacy</h4>
                <span className="inline-flex items-center text-[10px] text-[#30d158] font-mono bg-gh-success-subtle px-1.5 py-0.5 rounded-full border border-[#30d158]/30">
                  <ShieldCheck className="w-2.5 h-2.5 mr-0.5" /> No Trackers
                </span>
              </div>
              <p className="text-[11px] text-[#a1a8b3] leading-relaxed">
                RepoPulse uses browser LocalStorage strictly for session authentication, rate limit tracking, and caching GitHub security summaries. No third-party profiling or advertising cookies are utilized.{' '}
                <button
                  onClick={onOpenPrivacy}
                  className="text-gh-accent-fg hover:underline font-medium inline"
                >
                  Privacy Policy
                </button>
              </p>

              <div className="flex items-center space-x-2 pt-2">
                <button
                  onClick={() => handleConsent('all')}
                  className="flex-1 py-2 px-3 text-xs font-semibold rounded-xl bg-[#30d158] hover:bg-[#34c759] text-[#090c10] transition-colors flex items-center justify-center space-x-1 shadow-sm tap-feedback"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Accept Essential</span>
                </button>
                <button
                  onClick={() => handleConsent('essential')}
                  className="py-2 px-3 text-xs font-medium rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.1] text-[#f5f5f7] transition-colors tap-feedback"
                >
                  Strict Only
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
