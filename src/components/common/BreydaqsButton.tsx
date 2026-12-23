"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { sound } from "@/lib/sound";
import { haptics } from "@/lib/haptics";
import { MagneticWrapper } from "./MagneticWrapper";
import { CornerSnowDrift } from "./SnowDeposit";

interface BreydaqsButtonProps {
  children: string;
  href?: string;
  onClick?: (e: React.MouseEvent) => void;
  variant?: "dark" | "white" | "outline";
  showIcon?: boolean;
  icon?: React.ReactNode;
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  target?: string;
  rel?: string;
  enableMagnetic?: boolean;
  snowSide?: "left" | "right" | "none";
}

export function BreydaqsButton({
  children,
  href,
  onClick,
  variant = "dark",
  showIcon = true,
  icon,
  className = "",
  type = "button",
  disabled = false,
  target,
  rel,
  enableMagnetic = true,
  snowSide = "right",
}: BreydaqsButtonProps) {
  const variantClass =
    variant === "white"
      ? "breydaqs-btn-white"
      : variant === "outline"
      ? "bg-transparent border-[#F1C5C9]/30 text-[#FFF5F6] hover:border-[#C8E61C]/75"
      : "bg-[#350d1a]/90 text-[#FFF5F6] border-[#F1C5C9]/28";

  const content = (
    <>
      <span className="btn-text-track">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>

      {showIcon && (
        <span className="btn-icon-box" aria-hidden="true">
          <span className="icon-primary">
            {icon || <ArrowUpRight className="w-3.5 h-3.5" />}
          </span>
          <span className="icon-secondary">
            {icon || <ArrowUpRight className="w-3.5 h-3.5" />}
          </span>
        </span>
      )}

      {snowSide !== "none" && (
        <CornerSnowDrift
          side={snowSide}
          interactive={false}
          className="w-11 sm:w-14 h-3.5 sm:h-4 opacity-90"
        />
      )}
    </>
  );

  const handleMouseEnter = () => {
    sound.playPluck(160);
  };

  const handleClick = (e: React.MouseEvent) => {
    haptics.medium();
    sound.playChime();
    if (onClick) onClick(e);
  };

  const handleTouchStart = () => {
    haptics.light();
  };

  const buttonElement = href ? (
    <Link
      href={href}
      target={target}
      rel={rel}
      onMouseEnter={handleMouseEnter}
      onTouchStart={handleTouchStart}
      onClick={handleClick}
      className={`breydaqs-btn ${variantClass} active:scale-[0.98] touch-manipulation ${className}`}
    >
      {content}
    </Link>
  ) : (
    <button
      type={type}
      disabled={disabled}
      onMouseEnter={handleMouseEnter}
      onTouchStart={handleTouchStart}
      onClick={handleClick}
      className={`breydaqs-btn ${variantClass} active:scale-[0.98] touch-manipulation disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none ${className}`}
    >
      {content}
    </button>
  );

  if (enableMagnetic) {
    const isFullWidth = className.includes("w-full");
    return (
      <MagneticWrapper className={isFullWidth ? "w-full block" : ""}>
        {buttonElement}
      </MagneticWrapper>
    );
  }

  return buttonElement;
}
