"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

interface CopyButtonProps {
  textToCopy: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}

export function CopyButton({
  textToCopy,
  label = "Copy Result",
  copiedLabel = "Copied",
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  useEffect(() => {
    if (!copied && !copyError) return;
    const timer = window.setTimeout(() => {
      setCopied(false);
      setCopyError(false);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [copied, copyError]);

  async function handleCopy() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = textToCopy;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (!ok) throw new Error("Copy failed");
      }
      setCopyError(false);
      setCopied(true);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
          copied
            ? "border-[#14B8A6] bg-[#14B8A6]/10 text-[#0F766E]"
            : "border-[#E2E8F0] bg-white text-[#172033] hover:bg-[#F8FAFC] hover:border-[#CBD5E1]"
        } ${className}`}
        aria-live="polite"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-[#14B8A6]" aria-hidden="true" />
            <span>{copiedLabel}</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
            <span>{label}</span>
          </>
        )}
      </button>
      {copyError && (
        <span role="status" className="text-xs text-red-600">
          Clipboard unavailable
        </span>
      )}
    </div>
  );
}
