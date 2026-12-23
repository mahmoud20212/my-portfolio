"use client";

import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { createContext, useCallback, useContext, useState } from "react";
import styles from "./admin.module.css";

type ToastKind = "success" | "error";

type ToastItem = {
  id: number;
  kind: ToastKind;
  message: string;
};

type ToastContextValue = {
  toast: (message: string, kind?: ToastKind) => void;
};

const ToastContext = createContext<ToastContextValue>({
  toast: () => {},
});

export const useToast = () => useContext(ToastContext);

let nextId = 1;

export function AdminToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, kind: ToastKind = "success") => {
      const id = nextId++;
      setItems((prev) => [...prev.slice(-3), { id, kind, message }]);
      window.setTimeout(() => {
        dismiss(id);
      }, 4000);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className={styles.toastContainer} aria-live="polite" aria-atomic="true">
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className={`${styles.toastItem} ${
              item.kind === "success" ? styles.toastSuccess : styles.toastError
            }`}
          >
            <span className={styles.toastIcon} aria-hidden="true">
              {item.kind === "success" ? (
                <CheckCircle2 size={18} strokeWidth={2} />
              ) : (
                <AlertCircle size={18} strokeWidth={2} />
              )}
            </span>
            <span className={styles.toastMessage}>{item.message}</span>
            <button
              type="button"
              className={styles.toastClose}
              onClick={() => dismiss(item.id)}
              aria-label="Close"
            >
              <X size={15} strokeWidth={2} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
