import { motion, AnimatePresence } from 'framer-motion';
import { useCorpusStore } from '../state/useCorpusStore';

export default function Toast() {
  const toasts = useCorpusStore((state) => state.toasts);
  const removeToast = useCorpusStore((state) => state.removeToast);

  return (
    <div className="fixed bottom-8 right-8 z-50 flex flex-col gap-3">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            className={`glass px-6 py-4 rounded-xl flex items-center gap-3 min-w-[300px] shadow-2xl ${
              toast.type === 'success'
                ? 'border-green-500/50'
                : toast.type === 'error'
                ? 'border-red-500/50'
                : 'border-blue-500/50'
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${
                toast.type === 'success'
                  ? 'bg-green-400'
                  : toast.type === 'error'
                  ? 'bg-red-400'
                  : 'bg-blue-400'
              } animate-pulse`}
            />
            <span className="flex-1">{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              ✕
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}




