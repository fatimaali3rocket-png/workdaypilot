"use client";

import { useSyncExternalStore } from "react";

const subscribeNoop = () => () => {};

let cachedClientYear: string | null = null;

function getClientYearSnapshot(): string {
  if (cachedClientYear === null) {
    cachedClientYear = String(new Date().getFullYear());
  }
  return cachedClientYear;
}

function getServerYearSnapshot(): string {
  return "2026";
}

export function CurrentYear() {
  const year = useSyncExternalStore(
    subscribeNoop,
    getClientYearSnapshot,
    getServerYearSnapshot
  );
  return <>{year}</>;
}
