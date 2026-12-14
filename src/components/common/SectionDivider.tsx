"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export function SectionDivider({
  label,
  sublabel,
}: {
  label?: string;
  sublabel?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden={!label && !sublabel}
      className="relative py-6 sm:py-8 flex flex-col items-center justify-center overflow-hidden w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="flex items-center justify-center w-full gap-4">
        <motion.div
          initial={prefersReduced ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0.25 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="h-[1px] flex-1 origin-right bg-gradient-to-r from-transparent via-[#F1C5C9]/22 to-[#D4AF37]/50 will-change-transform"
        />

        {label ? (
          <motion.span
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 4 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="font-mono text-[10px] tracking-[0.26em] text-[#F1C5C9]/80 uppercase"
          >
            {label}
          </motion.span>
        ) : (
          <motion.span
            initial={prefersReduced ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="w-1.5 h-1.5 rotate-45 bg-[#C8E61C]/90 shadow-[0_0_12px_rgba(200,230,28,0.55)] shrink-0"
          />
        )}

        <motion.div
          initial={prefersReduced ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0.25 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="h-[1px] flex-1 origin-left bg-gradient-to-l from-transparent via-[#F1C5C9]/22 to-[#D4AF37]/50 will-change-transform"
        />
      </div>

      {sublabel && (
        <p className="mt-2 text-[11px] font-mono text-zinc-500 tracking-widest uppercase text-center">
          {sublabel}
        </p>
      )}
    </div>
  );
}

