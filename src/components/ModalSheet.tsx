import React, { useEffect } from 'react';
import { motion, AnimatePresence, PanInfo } from 'motion/react';
import { SPRING_SHEET, SPRING_SNAPPY, projectMomentum } from '../utils/springs';

interface ModalSheetProps {
  isOpen: boolean;
  onClose: () => void;
  maxWidthClass?: string;
  maxHeightClass?: string;
  children: React.ReactNode;
}

/**
 * Apple-style translucent modal sheet with dimming scrim,
 * Escape key dismissal, and velocity-aware drag-to-dismiss on touch.
 */
export const ModalSheet: React.FC<ModalSheetProps> = ({
  isOpen,
  onClose,
  maxWidthClass = 'max-w-xl',
  maxHeightClass = 'max-h-[90vh]',
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const projectedY = info.offset.y + projectMomentum(info.velocity.y, 0.99);
    if (projectedY > 90) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={SPRING_SNAPPY}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 18 }}
            transition={SPRING_SHEET}
            drag="y"
            dragConstraints={{ top: 0, bottom: 220 }}
            dragElastic={{ top: 0.08, bottom: 0.45 }}
            dragListener={false}
            onDragEnd={handleDragEnd}
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${maxWidthClass} ${maxHeightClass} glass-sheet rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden`}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
