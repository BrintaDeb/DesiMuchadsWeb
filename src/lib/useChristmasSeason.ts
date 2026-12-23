"use client";

import { useSyncExternalStore } from "react";
import {
  MAX_SAFE_TIMEOUT_MS,
  getRemainingChristmasMs,
  getRemainingWinterMs,
  isChristmasSeasonActive,
  isWinterSeasonActive,
} from "./christmasSeason";

function makeSeasonSubscriber(getRemaining: () => number) {
  return (onStoreChange: () => void): (() => void) => {
    if (typeof window === "undefined") {
      return () => {};
    }

    let timerId: number | undefined;
    let cancelled = false;

    const schedule = () => {
      if (cancelled) return;
      const remaining = getRemaining();
      if (remaining <= 0) {
        onStoreChange();
        return;
      }
      const delay = Math.min(remaining, MAX_SAFE_TIMEOUT_MS);
      timerId = window.setTimeout(() => {
        if (cancelled) return;
        if (getRemaining() <= 0) {
          onStoreChange();
        } else {
          schedule();
        }
      }, delay);
    };

    schedule();

    return () => {
      cancelled = true;
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  };
}

const subscribeChristmasExpiry = makeSeasonSubscriber(getRemainingChristmasMs);
const subscribeWinterExpiry = makeSeasonSubscriber(getRemainingWinterMs);

const getServerSnapshot = () => false;

/**
 * Hydration-safe hook that stays true strictly until 30 December 2026,
 * 01:00 AM IST, then automatically flips to false without a page reload.
 */
export function useChristmasSeasonActive(): boolean {
  return useSyncExternalStore(
    subscribeChristmasExpiry,
    () => isChristmasSeasonActive(),
    getServerSnapshot
  );
}

/**
 * Hydration-safe hook that stays true strictly until 20 February 2027,
 * 01:00 AM IST (mid-to-late February), then automatically retires the winter
 * snow deposits, footer pile, and snowfall cleanly.
 */
export function useWinterSeasonActive(): boolean {
  return useSyncExternalStore(
    subscribeWinterExpiry,
    () => isWinterSeasonActive(),
    getServerSnapshot
  );
}
