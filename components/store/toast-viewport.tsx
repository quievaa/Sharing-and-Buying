"use client";

import * as React from "react";
import { CheckCircle2, Info, AlertCircle, X } from "lucide-react";
import { useStore } from "@/context/store-context";

export function ToastViewport() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 left-5 z-[60] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-[12px] bg-[#11141c]/95 backdrop-blur-md border border-[#2a344a] shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
        >
          {toast.variant === "error" ? (
            <AlertCircle className="size-5 text-rose-400 shrink-0 mt-0.5" />
          ) : toast.variant === "info" ? (
            <Info className="size-5 text-[#00d4ff] shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="size-5 text-emerald-400 shrink-0 mt-0.5" />
          )}

          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-[#f4f7fb]">
              {toast.title}
            </p>
            {toast.description && (
              <p className="text-[12px] text-[#8b97ae] mt-0.5 line-clamp-2">
                {toast.description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Đóng thông báo"
            className="text-[#647087] hover:text-[#f4f7fb] cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
