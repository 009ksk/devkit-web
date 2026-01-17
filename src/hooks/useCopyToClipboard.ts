"use client";

import { useState, useCallback } from "react";

type CopiedValue = string | null;

interface UseCopyToClipboardReturn {
  copiedText: CopiedValue;
  copy: (text: string) => Promise<boolean>;
  isCopied: boolean;
}

export function useCopyToClipboard(
  resetDelay: number = 2000
): UseCopyToClipboardReturn {
  const [copiedText, setCopiedText] = useState<CopiedValue>(null);
  const [isCopied, setIsCopied] = useState(false);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      if (!navigator?.clipboard) {
        console.warn("Clipboard not supported");
        return false;
      }

      try {
        await navigator.clipboard.writeText(text);
        setCopiedText(text);
        setIsCopied(true);

        setTimeout(() => {
          setIsCopied(false);
          setCopiedText(null);
        }, resetDelay);

        return true;
      } catch (error) {
        console.warn("Copy failed", error);
        setCopiedText(null);
        setIsCopied(false);
        return false;
      }
    },
    [resetDelay]
  );

  return { copiedText, copy, isCopied };
}
