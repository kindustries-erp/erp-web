import { X } from "lucide-react";
import { cn } from "@/shared/utils";
import { AppTooltip } from "@/v2/shared/components/atoms/v2-tooltip";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  showTooltip?: boolean;
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  className,
  inputClassName,
  showTooltip = true,
}: SearchInputProps) {
  return (
    <AppTooltip
      content={placeholder}
      side="bottom"
      disabled={!showTooltip || !placeholder}
      triggerOnFocus={value === ""}
    >
      <div className={cn("relative inline-flex", className)}>
        <input
          type="text"
          placeholder={placeholder}
          aria-label={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn("form-input w-full pr-7", inputClassName)}
        />
        {value && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => onChange("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[color:var(--muted-fg)] hover:text-foreground transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>
    </AppTooltip>
  );
}
