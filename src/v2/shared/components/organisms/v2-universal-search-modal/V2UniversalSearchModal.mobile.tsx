import React from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/v2/shared/utils/cn";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { Sheet, SheetContent, SheetTitle } from "@/v2/shared/ui/sheet";
import { V2Button, V2Input, V2Text } from "@/v2/shared/components/atoms";
import type {
  V2UniversalSearchViewProps,
  V2SearchItem,
} from "./V2UniversalSearchModal.type";

export const V2UniversalSearchModalMobile: React.FC<
  V2UniversalSearchViewProps
> = ({ open, onClose, query, setQuery, results, handleSelect, inputRef }) => {
  const { t } = useV2Translation();

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent
        side="bottom"
        hideCloseButton
        style={{
          background: "var(--popup-bg, var(--surface))",
          boxShadow: "var(--popup-shadow)",
          backdropFilter: "blur(var(--glass-blur, 8px)) saturate(180%)",
          WebkitBackdropFilter: "blur(var(--glass-blur, 8px)) saturate(180%)",
        }}
        className={cn(
          "h-[88dvh] max-h-[88dvh] p-0 rounded-t-2xl flex flex-col",
          "border-t border-[color:var(--popup-border,var(--border))] text-foreground",
        )}
      >
        <SheetTitle className="sr-only">
          {t("v2.universalSearch.title", "Tìm kiếm toàn cục")}
        </SheetTitle>

        {/* Drag handle / top bar */}
        <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-[color:var(--popup-border,var(--border))]">
          <div className="w-8 h-1 rounded-full bg-muted-fg/20 mx-auto" />
          <V2Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onClose}
            className="p-1 h-auto rounded-full text-muted-fg hover:text-foreground"
            aria-label={t("v2.universalSearch.hintClose", "đóng")}
          >
            <X className="w-4 h-4" />
          </V2Button>
        </div>

        {/* Search Input Bar with V2Input atom */}
        <div className="px-3 py-2 border-b border-[color:var(--popup-border,var(--border))] bg-transparent">
          <V2Input
            ref={inputRef}
            variant="search"
            size="md"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(
              "v2.universalSearch.placeholder",
              "Tìm kiếm menu, tác vụ...",
            )}
            leftIcon={<Search className="w-4 h-4 text-muted-fg opacity-70" />}
            rightIcon={
              query ? (
                <V2Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => setQuery("")}
                  className="p-1 h-auto text-muted-fg hover:text-foreground cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </V2Button>
              ) : undefined
            }
          />
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-fg">
              <V2Text variant="body-sm" color="muted">
                {t(
                  "v2.universalSearch.noResults",
                  "Không tìm thấy kết quả phù hợp",
                )}
              </V2Text>
            </div>
          ) : (
            results.map((item: V2SearchItem) => (
              <div
                key={item.id}
                className={cn(
                  "group flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer text-sm transition-colors select-none",
                  "text-foreground hover:bg-[color:var(--popup-bg-hover,var(--surface-hover))]",
                  "active:bg-[color:var(--popup-bg-hover,var(--surface-hover))]",
                )}
                onClick={() => handleSelect(item)}
              >
                <span className="flex-shrink-0 text-muted-fg opacity-75 group-hover:opacity-100 group-active:opacity-100 group-hover:text-foreground group-active:text-foreground transition-colors">
                  {item.icon}
                </span>
                <span className="flex-1 truncate flex flex-col min-w-0">
                  <V2Text
                    as="span"
                    variant="body-sm"
                    truncate
                    className="font-medium text-foreground transition-colors"
                  >
                    {item.title}
                  </V2Text>
                  {item.group && (
                    <V2Text
                      as="span"
                      variant="caption"
                      className="text-muted-fg truncate"
                    >
                      {item.group}
                    </V2Text>
                  )}
                </span>
                {item.category && (
                  <V2Text
                    as="span"
                    variant="caption"
                    className="text-[10px] text-muted-fg uppercase tracking-wider font-semibold flex-shrink-0"
                  >
                    {item.category}
                  </V2Text>
                )}
              </div>
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
