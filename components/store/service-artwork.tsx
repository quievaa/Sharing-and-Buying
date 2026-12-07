"use client";

import * as React from "react";
import {
  Sparkles,
  Terminal,
  Play,
  Palette,
  Cloud,
  Shield,
  GraduationCap,
  Music,
} from "lucide-react";
import type { AccountCategory } from "@/types/store";
import { cn } from "@/lib/utils";

interface ServiceArtworkProps {
  brandCode: string;
  provider: string;
  accentHex: string;
  category: AccountCategory;
  image?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function GeminiSparkleIcon({
  className,
  accentHex,
}: {
  className?: string;
  accentHex: string;
}) {
  const gradId = React.useId();
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a5f3fc" />
          <stop offset="45%" stopColor={accentHex} />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <path
        d="M14 2C14.8 9.2 18.8 13.2 26 14C18.8 14.8 14.8 18.8 14 26C13.2 18.8 9.2 14.8 2 14C9.2 13.2 13.2 9.2 14 2Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
}

function getCategoryIcon(category: AccountCategory, brandCode: string) {
  if (brandCode === "SPT") return Music;
  switch (category) {
    case "AI_TOOLS":
      return Sparkles;
    case "ENTERTAINMENT":
      return Play;
    case "DESIGN_WORK":
      return Palette;
    case "DEV_CLOUD":
      return brandCode === "G1+" ? Cloud : Terminal;
    case "SECURITY_VPN":
      return Shield;
    case "EDUCATION":
      return GraduationCap;
  }
}

export function ServiceArtwork({
  brandCode,
  provider,
  accentHex,
  category,
  image,
  size = "md",
  className,
}: ServiceArtworkProps) {
  const isGemini =
    brandCode === "FAM" ||
    brandCode === "GML" ||
    brandCode === "GEM" ||
    provider.toLowerCase().includes("gemini") ||
    provider.toLowerCase().includes("google ai");

  if (size === "sm") {
    return (
      <div
        className={cn(
          "size-12 rounded-[10px] relative overflow-hidden flex flex-col items-center justify-center border border-white/10 shrink-0",
          className
        )}
        style={{
          background: `radial-gradient(circle at 25% 20%, ${accentHex}38, #0b0e14 75%)`,
        }}
      >
        {isGemini ? (
          <GeminiSparkleIcon className="size-6" accentHex={accentHex} />
        ) : (
          <span
            className="font-mono font-extrabold text-[13px] tracking-tight"
            style={{ color: accentHex }}
          >
            {brandCode}
          </span>
        )}
      </div>
    );
  }

  // Render full custom banner image if available
  if (image) {
    return (
      <div
        className={cn(
          "relative w-full overflow-hidden select-none bg-[#07090e]",
          size === "lg" ? "h-full min-h-[300px]" : "h-[215px]",
          className
        )}
      >
        <img
          src={image}
          alt={provider}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#11141c]/80 via-transparent to-black/25 pointer-events-none" />
      </div>
    );
  }

  const Icon = getCategoryIcon(category, brandCode);

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden flex items-center justify-center select-none bg-[#090b10]",
        size === "lg" ? "h-full min-h-[300px]" : "h-[215px]",
        className
      )}
    >
      <div
        className="absolute inset-0 opacity-65 transition-opacity duration-500 group-hover:opacity-90"
        style={{
          background: `radial-gradient(ellipse 75% 70% at 50% 45%, ${accentHex}2a, transparent 72%)`,
        }}
      />
      <div
        className="absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div
        className="absolute top-0 inset-x-0 h-[2px] opacity-70"
        style={{
          background: `linear-gradient(90deg, transparent, ${accentHex}, transparent)`,
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-3">
        <div
          className={cn(
            "rounded-[18px] bg-[#0b0e14]/90 backdrop-blur-md border flex items-center justify-center shadow-[0_12px_36px_rgba(0,0,0,0.75)] transition-transform duration-300 group-hover:scale-105",
            size === "lg" ? "size-24" : "size-[72px]"
          )}
          style={{
            borderColor: `${accentHex}55`,
            boxShadow: `0 0 36px ${accentHex}22`,
          }}
        >
          {isGemini ? (
            <GeminiSparkleIcon
              className={cn(size === "lg" ? "size-12" : "size-9")}
              accentHex={accentHex}
            />
          ) : (
            <div className="flex flex-col items-center">
              <Icon
                className={cn(size === "lg" ? "size-7 mb-1" : "size-5 mb-0.5")}
                style={{ color: accentHex }}
              />
              <span
                className={cn(
                  "font-mono font-black tracking-wider leading-none",
                  size === "lg" ? "text-[20px]" : "text-[16px]"
                )}
                style={{ color: "#f4f7fb" }}
              >
                {brandCode}
              </span>
            </div>
          )}
        </div>

        <span
          className="px-2.5 py-0.5 rounded-[100px] bg-[#06070a]/80 border text-[10px] font-mono font-semibold uppercase tracking-widest"
          style={{
            borderColor: `${accentHex}40`,
            color: accentHex,
          }}
        >
          {provider}
        </span>
      </div>
    </div>
  );
}
