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
import styles from "./service-artwork.module.css";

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

  const accentVarStyle = {
    "--artwork-accent": accentHex,
  } as React.CSSProperties;

  if (size === "sm") {
    return (
      <div className={cn(styles.thumb, className)} style={accentVarStyle}>
        {isGemini ? (
          <GeminiSparkleIcon
            className={styles.thumbSparkle}
            accentHex={accentHex}
          />
        ) : (
          <span className={styles.thumbCode}>{brandCode}</span>
        )}
      </div>
    );
  }

  const sizeClass = size === "lg" ? styles.sizeLg : styles.sizeMd;

  if (image) {
    return (
      <div className={cn(styles.imageContainer, sizeClass, className)}>
        <img src={image} alt={provider} className={styles.bannerImage} />
        <div className={styles.bannerScrim} />
      </div>
    );
  }

  const Icon = getCategoryIcon(category, brandCode);

  return (
    <div
      className={cn(styles.generatedContainer, sizeClass, className)}
      style={accentVarStyle}
    >
      <div className={styles.radialGlow} />
      <div className={styles.gridBackdrop} />
      <div className={styles.topAccentLine} />

      <div className={styles.centerStack}>
        <div
          className={cn(
            styles.emblemCard,
            size === "lg" ? styles.emblemLg : styles.emblemMd
          )}
        >
          {isGemini ? (
            <GeminiSparkleIcon
              className={size === "lg" ? styles.sparkleLg : styles.sparkleMd}
              accentHex={accentHex}
            />
          ) : (
            <div className={styles.iconStack}>
              <Icon
                className={cn(
                  styles.categoryIcon,
                  size === "lg" ? styles.categoryIconLg : styles.categoryIconMd
                )}
              />
              <span
                className={cn(
                  styles.brandCodeText,
                  size === "lg" ? styles.brandCodeLg : styles.brandCodeMd
                )}
              >
                {brandCode}
              </span>
            </div>
          )}
        </div>

        <span className={styles.providerPill}>{provider}</span>
      </div>
    </div>
  );
}
