import { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
};

let _id = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', duration = 4000) => {
    const id = ++_id;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toast = {
    success: (msg, dur) => addToast(msg, 'success', dur),
    error:   (msg, dur) => addToast(msg, 'error', dur),
    info:    (msg, dur) => addToast(msg, 'info', dur),
    warning: (msg, dur) => addToast(msg, 'warning', dur),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
};

// ── Inline container & item ──────────────────────────────────────────────────

import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react';

const CONFIG = {
  success: {
    icon: CheckCircle2,
    bg: 'bg-emerald-500/15 border-emerald-500/30',
    icon_color: 'text-emerald-400',
    bar: 'bg-emerald-500',
    title: 'Success',
  },
  error: {
    icon: XCircle,
    bg: 'bg-red-500/15 border-red-500/30',
    icon_color: 'text-red-400',
    bar: 'bg-red-500',
    title: 'Error',
  },
  info: {
    icon: Info,
    bg: 'bg-blue-500/15 border-blue-500/30',
    icon_color: 'text-blue-400',
    bar: 'bg-blue-500',
    title: 'Info',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-amber-500/15 border-amber-500/30',
    icon_color: 'text-amber-400',
    bar: 'bg-amber-500',
    title: 'Warning',
  },
};

const ToastContainer = ({ toasts, onRemove }) => (
  <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none w-96">
    <AnimatePresence mode="popLayout">
      {toasts.map(toast => {
        const cfg = CONFIG[toast.type] || CONFIG.success;
        const Icon = cfg.icon;
        return (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, x: 80, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 80, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className={`pointer-events-auto relative flex items-start gap-4 px-5 py-4 rounded-2xl border backdrop-blur-xl shadow-2xl overflow-hidden ${cfg.bg}`}
          >
            {/* Animated progress bar at bottom */}
            <motion.div
              className={`absolute bottom-0 left-0 h-0.5 ${cfg.bar}`}
              initial={{ width: '100%' }}
              animate={{ width: '0%' }}
              transition={{ duration: 4, ease: 'linear' }}
            />

            <div className={`mt-0.5 shrink-0 ${cfg.icon_color}`}>
              <Icon size={22} strokeWidth={2} />
            </div>

            <div className="flex-1 min-w-0">
              <p className={`text-xs font-bold uppercase tracking-widest mb-0.5 ${cfg.icon_color}`}>{cfg.title}</p>
              <p className="text-sm text-slate-200 leading-snug">{toast.message}</p>
            </div>

            <button
              onClick={() => onRemove(toast.id)}
              className="shrink-0 mt-0.5 text-slate-500 hover:text-slate-200 transition-colors"
            >
              <X size={16} />
            </button>
          </motion.div>
        );
      })}
    </AnimatePresence>
  </div>
);

export default ToastProvider;
