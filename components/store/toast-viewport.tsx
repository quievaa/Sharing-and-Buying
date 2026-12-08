"use client";

import * as React from "react";
import { CheckCircle2, Info, AlertCircle, X } from "lucide-react";
import { useStore } from "@/context/store-context";
import { cn } from "@/lib/utils";
import styles from "./toast-viewport.module.css";

export function ToastViewport() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className={styles.viewport}>
      {toasts.map((toast) => (
        <div key={toast.id} className={styles.toast}>
          {toast.variant === "error" ? (
            <AlertCircle className={cn(styles.icon, styles.iconError)} />
          ) : toast.variant === "info" ? (
            <Info className={cn(styles.icon, styles.iconInfo)} />
          ) : (
            <CheckCircle2 className={cn(styles.icon, styles.iconSuccess)} />
          )}

          <div className={styles.content}>
            <p className={styles.title}>{toast.title}</p>
            {toast.description && (
              <p className={styles.description}>{toast.description}</p>
            )}
          </div>

          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Đóng thông báo"
            className={styles.dismissButton}
          >
            <X className={styles.dismissIcon} />
          </button>
        </div>
      ))}
    </div>
  );
}
