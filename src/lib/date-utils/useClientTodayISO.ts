"use client";

import { useSyncExternalStore } from "react";
import { getTodayLocalISO } from "./dateOnly";

// Deterministic weekday fallback for SSR/hydration before client local date applies.
const SERVER_FALLBACK_ISO = "2026-01-05";

const subscribeNoop = () => () => {};

let cachedClientToday: string | null = null;

function getClientTodaySnapshot(): string {
  if (cachedClientToday === null) {
    cachedClientToday = getTodayLocalISO();
  }
  return cachedClientToday;
}

function getServerTodaySnapshot(): string {
  return SERVER_FALLBACK_ISO;
}

export function useClientTodayISO(): string {
  return useSyncExternalStore(
    subscribeNoop,
    getClientTodaySnapshot,
    getServerTodaySnapshot
  );
}
