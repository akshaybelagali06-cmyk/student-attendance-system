import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import useUiStore from '../../store/uiStore';

const Toast = () => {
  const { toasts, removeToast } = useUiStore();

  const icons = {
    success: <CheckCircle2 className="text-emerald-500" size={18} />,
    error: <AlertCircle className="text-rose-500" size={18} />,
    warning: <AlertCircle className="text-amber-500" size={18} />,
    info: <Info className="text-blue-500" size={18} />,
  };

  const borders = {
    success: 'border-emerald-500/20 bg-emerald-500/5 dark:bg-emerald-950/20',
    error: 'border-rose-500/20 bg-rose-500/5 dark:bg-rose-950/20',
    warning: 'border-amber-500/20 bg-amber-500/5 dark:bg-amber-950/20',
    info: 'border-blue-500/20 bg-blue-500/5 dark:bg-blue-950/20',
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col space-y-3 max-w-sm w-full">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
            layout
            className={`flex items-start justify-between p-4 rounded-xl border backdrop-blur-md shadow-lg ${borders[toast.type] || borders.info}`}
          >
            <div className="flex space-x-3">
              <div className="mt-0.5">{icons[toast.type] || icons.info}</div>
              <p className="text-sm font-medium text-[var(--text-primary)]">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-4 p-0.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default Toast;
