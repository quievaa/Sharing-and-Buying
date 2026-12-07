"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  size?: "sm" | "md" | "lg" | "xl";
  children: React.ReactNode;
  footer?: React.ReactNode;
  closeOnBackdrop?: boolean;
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  size = "md",
  children,
  footer,
  closeOnBackdrop = true,
}: ModalProps) {
  const onCloseRef = React.useRef(onClose);

  React.useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  React.useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizeStyles: Record<NonNullable<ModalProps["size"]>, string> = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
        onClick={closeOnBackdrop ? onClose : undefined}
        aria-hidden="true"
      />

      <div
        className={cn(
          "relative w-full bg-[#11141c] rounded-[16px] border border-[#252d40] shadow-[0_24px_64px_rgba(0,0,0,0.75)]",
          "flex flex-col max-h-[90vh] overflow-hidden z-10",
          sizeStyles[size]
        )}
      >
        {(title || description) && (
          <div className="px-6 py-5 border-b border-[#1e2433] flex items-start justify-between gap-4">
            <div className="space-y-1">
              {title && (
                <h3 className="text-[18px] font-semibold text-[#f4f7fb] tracking-tight">
                  {title}
                </h3>
              )}
              {description && (
                <p className="text-[13px] text-[#8b97ae] leading-relaxed">
                  {description}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              aria-label="Đóng"
              className="text-[#8b97ae] hover:text-[#f4f7fb] p-1.5 rounded-[8px] hover:bg-[#1a1f2e] transition-colors cursor-pointer shrink-0"
            >
              <X className="size-5" />
            </button>
          </div>
        )}

        <div className="p-6 overflow-y-auto text-[14px] text-[#cbd5e1] leading-relaxed flex-1">
          {children}
        </div>

        {footer && (
          <div className="px-6 py-4 border-t border-[#1e2433] bg-[#0b0e14] flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
