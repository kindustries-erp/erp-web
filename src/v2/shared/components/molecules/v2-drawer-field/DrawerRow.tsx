import React, { useState } from "react";
import { Copy, Check } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { copyTextToClipboard } from "@/v2/shared/components/atoms/v2-copy-button/V2CopyButton.helper";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import type { DrawerRowProps } from "./DrawerField.type";

export const DrawerRow: React.FC<DrawerRowProps> = ({
  label,
  value,
  copyable = false,
  copyText,
  className,
  labelClassName,
  valueClassName,
  multiline,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const textToCopy =
      copyText ||
      (typeof value === "string" || typeof value === "number"
        ? String(value)
        : "");
    if (!textToCopy) return;
    const ok = await copyTextToClipboard(textToCopy);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const truncateLines = multiline ? (multiline === true ? 2 : multiline) : 1;

  return (
    <div
      className={cn(
        "flex justify-between py-1.5 border-b border-border/40 dark:border-white/[0.04] last:border-b-0 text-xs gap-3",
        multiline ? "items-start min-h-[36px]" : "items-center min-h-[36px]",
        className,
      )}
    >
      <V2Text
        color="muted"
        variant="body-sm"
        className={cn(
          "font-normal shrink-0 max-w-[45%] truncate select-none",
          labelClassName,
        )}
      >
        {label}
      </V2Text>

      <div
        className={cn(
          "flex gap-1.5 text-foreground font-medium text-right break-words select-text min-w-0 justify-end flex-1",
          multiline ? "items-start" : "items-center",
          valueClassName,
        )}
      >
        {typeof value === "string" || typeof value === "number" ? (
          <V2Text
            variant="body-sm"
            weight="medium"
            truncate={truncateLines}
            className={cn(
              multiline
                ? "whitespace-normal text-right break-words"
                : "truncate",
              "text-foreground",
            )}
          >
            {value}
          </V2Text>
        ) : (
          <div className="flex w-full min-w-0 items-center justify-end">
            {value}
          </div>
        )}
        {copyable && (
          <V2Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={handleCopy}
            aria-label="Copy to clipboard"
            className="h-6 w-6 p-0 text-muted-fg hover:text-foreground shrink-0 cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </V2Button>
        )}
      </div>
    </div>
  );
};
