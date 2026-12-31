import { AnimatePresence, motion } from 'framer-motion';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 12 }}
            className="w-full max-w-md rounded-3xl border border-amber-200/20 bg-[#2d180f] p-6 shadow-2xl"
          >
            <h3 className="font-display text-xl font-bold text-amber-50">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-amber-100/80">{message}</p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={onCancel}
                className="rounded-full border border-amber-200/20 px-4 py-2 text-sm font-semibold text-amber-100 hover:bg-amber-100/10 transition cursor-pointer disabled:opacity-50"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={onConfirm}
                className={`rounded-full px-5 py-2 text-sm font-bold text-white shadow-lg transition cursor-pointer disabled:opacity-50 ${
                  danger
                    ? 'bg-gradient-to-r from-rose-500 to-red-600 hover:brightness-110'
                    : 'bg-gradient-to-r from-amber-500 to-pink-500 hover:brightness-110'
                }`}
              >
                {busy ? 'Working...' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
