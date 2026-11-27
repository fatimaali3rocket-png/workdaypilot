"use client";

import { Info } from "lucide-react";
import { COUNTRY_OPTIONS, getCountryProfile } from "@/data/countries";
import type { CountryCode } from "@/types/calculator";

interface CountryRegionSelectorProps {
  countryCode: CountryCode;
  regionCode: string;
  onCountryChange: (code: CountryCode) => void;
  onRegionChange: (regionCode: string) => void;
  idPrefix?: string;
}

export function CountryRegionSelector({
  countryCode,
  regionCode,
  onCountryChange,
  onRegionChange,
  idPrefix = "country",
}: CountryRegionSelectorProps) {
  const profile = getCountryProfile(countryCode);

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${idPrefix}-select`}
            className="block text-sm font-medium text-[#172033]"
          >
            Country / Holiday Calendar
          </label>
          <select
            id={`${idPrefix}-select`}
            value={countryCode}
            onChange={(e) => {
              const nextCode = e.target.value as CountryCode;
              onCountryChange(nextCode);
              const nextProfile = getCountryProfile(nextCode);
              onRegionChange(nextProfile.regions[0]?.code ?? "");
            }}
            className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none"
          >
            {COUNTRY_OPTIONS.map((option) => (
              <option key={option.countryCode} value={option.countryCode}>
                {option.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-region-select`}
            className="block text-sm font-medium text-[#172033]"
          >
            Region / Jurisdiction
          </label>
          <select
            id={`${idPrefix}-region-select`}
            value={regionCode}
            disabled={profile.regions.length === 0}
            onChange={(e) => onRegionChange(e.target.value)}
            className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
          >
            {profile.regions.length === 0 ? (
              <option value="">Not applicable (Standard mode)</option>
            ) : (
              profile.regions.map((region) => (
                <option key={region.code} value={region.code}>
                  {region.name}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-xs text-[#64748B]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
        <div>
          <span className="font-semibold text-[#172033]">
            Public holiday exclusion: Unavailable in MVP 1.0.{" "}
          </span>
          <span>{profile.disclaimer}</span>
        </div>
      </div>
    </div>
  );
}
