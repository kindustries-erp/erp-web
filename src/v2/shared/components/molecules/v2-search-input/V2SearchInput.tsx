import * as React from "react";
import { Search, X } from "lucide-react";
import { AppTooltip } from "@/v2/shared/components/atoms/v2-tooltip";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Kbd } from "@/v2/shared/components/atoms/v2-kbd";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { Input } from "@/v2/shared/ui";
import { cn } from "@/v2/shared/utils/cn";
import { useV2SearchInput } from "./V2SearchInput.hook";
import type { V2SearchInputProps } from "./V2SearchInput.type";

export const V2SearchInput: React.FC<V2SearchInputProps> = ({
  value = "",
  onChange,
  placeholder,
  debounceMs = 300,
  className,
  inputClassName,
  showTooltip = true,
  inputRef,
  shortcutKeys,
}) => {
  const { t } = useV2Translation();
  const { draft, setDraft, commit } = useV2SearchInput({
    value,
    onChange,
    debounceMs,
  });
  const label = placeholder ?? t("v2.table.search", "Tìm kiếm...");

  return (
    <AppTooltip
      content={label}
      side="bottom"
      disabled={!showTooltip || !label}
      triggerOnFocus={draft === ""}
    >
      <div
        className={cn(
          "relative w-full sm:w-64 lg:w-72 sm:focus-within:w-80 transition-[width] duration-200",
          className,
        )}
      >
        <Search
          aria-hidden
          className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          ref={inputRef}
          type="text"
          value={draft}
          placeholder={label}
          aria-label={label}
          aria-keyshortcuts={
            shortcutKeys?.length ? "Control+F Meta+F" : undefined
          }
          className={cn(
            "h-8 pl-8 text-sm",
            draft.trim() !== "" && "border-primary/50 bg-primary/5",
            draft === "" && shortcutKeys?.length ? "pr-14" : "pr-8",
            inputClassName,
          )}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") commit(draft);
            if (event.key === "Escape") commit("");
          }}
        />
        {draft === "" && shortcutKeys && shortcutKeys.length > 0 && (
          <V2Kbd
            keys={shortcutKeys}
            aria-hidden
            className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 sm:inline-flex"
          />
        )}
        {draft !== "" && (
          <V2Button
            variant="ghost"
            size="xs"
            aria-label={t("v2.table.clearSearch", "Xóa tìm kiếm")}
            className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2 p-0"
            onClick={() => commit("")}
          >
            <X className="h-3.5 w-3.5" />
          </V2Button>
        )}
      </div>
    </AppTooltip>
  );
};
V2SearchInput.displayName = "V2SearchInput";
