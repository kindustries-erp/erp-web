import React from "react";
import { Search } from "lucide-react";
import { cn } from "@/v2/shared/utils/cn";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { Dialog, DialogContent, DialogTitle } from "@/v2/shared/ui/dialog";
import { V2Input, V2Text } from "@/v2/shared/components/atoms";
import type {
  V2UniversalSearchViewProps,
  V2SearchItem,
} from "./V2UniversalSearchModal.type";

export const V2UniversalSearchModalDesktop: React.FC<
  V2UniversalSearchViewProps
> = ({
  open,
  onClose,
  query,
  setQuery,
  results,
  selectedIndex,
  setSelectedIndex,
  handleKeyDown,
  handleSelect,
  inputRef,
}) => {
  const { t } = useV2Translation();

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        hideCloseButton
        hideOverlay
        style={{
          background: "var(--popup-bg, var(--surface))",
          boxShadow: "var(--popup-shadow)",
          backdropFilter: "blur(var(--glass-blur, 8px)) saturate(180%)",
          WebkitBackdropFilter: "blur(var(--glass-blur, 8px)) saturate(180%)",
        }}
        className={cn(
          "top-[15vh] translate-y-0 p-0 max-w-[560px] overflow-hidden rounded-2xl",
          "border border-[color:var(--popup-border,var(--border))] text-foreground",
        )}
      >
        <DialogTitle className="sr-only">
          {t("v2.universalSearch.title", "Tìm kiếm toàn cục")}
        </DialogTitle>

        {/* Search Input Bar with V2Input atom */}
        <div className="px-3 py-2 border-b border-[color:var(--popup-border,var(--border))] bg-transparent">
          <V2Input
            ref={inputRef}
            variant="search"
            size="md"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t(
              "v2.universalSearch.placeholder",
              "Tìm kiếm menu, tác vụ...",
            )}
            leftIcon={<Search className="w-4 h-4 text-muted-fg opacity-70" />}
            rightIcon={
              <kbd className="border border-[color:var(--popup-border,var(--border))] rounded px-1.5 py-0.5 select-none inline-flex items-center">
                <V2Text
                  as="span"
                  variant="caption"
                  className="text-[10px] text-muted-fg font-mono"
                >
                  {t("v2.universalSearch.escKey", "Esc")}
                </V2Text>
              </kbd>
            }
          />
        </div>

        {/* Results List */}
        <div className="max-h-[360px] overflow-y-auto p-1.5 space-y-0.5">
          {results.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-fg">
              <V2Text variant="body-sm" color="muted">
                {t(
                  "v2.universalSearch.noResults",
                  "Không tìm thấy kết quả phù hợp",
                )}
              </V2Text>
            </div>
          ) : (
            results.map((item: V2SearchItem, idx: number) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  data-selected={isSelected ? "true" : "false"}
                  className={cn(
                    "group flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer text-sm transition-all duration-150 select-none",
                    isSelected
                      ? "bg-[color:var(--popup-bg-hover,var(--surface-hover))] text-foreground shadow-xs"
                      : "text-foreground hover:bg-[color:var(--popup-bg-hover,var(--surface-hover))]",
                  )}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                >
                  <span
                    className={cn(
                      "flex-shrink-0 transition-colors",
                      isSelected
                        ? "text-foreground opacity-100"
                        : "text-muted-fg opacity-75 group-hover:text-foreground group-hover:opacity-100",
                    )}
                  >
                    {item.icon}
                  </span>
                  <span className="flex-1 truncate flex items-baseline gap-1.5 min-w-0">
                    <V2Text
                      as="span"
                      variant="body-sm"
                      truncate
                      className={cn(
                        "text-foreground transition-colors",
                        isSelected && "font-semibold",
                      )}
                    >
                      {item.title}
                    </V2Text>
                    {item.group && (
                      <V2Text
                        as="span"
                        variant="caption"
                        className="text-muted-fg font-normal truncate"
                      >
                        • {item.group}
                      </V2Text>
                    )}
                  </span>
                  {item.category && (
                    <V2Text
                      as="span"
                      variant="caption"
                      className={cn(
                        "text-[10px] uppercase tracking-wider font-semibold flex-shrink-0 transition-colors",
                        isSelected
                          ? "text-foreground opacity-80"
                          : "text-muted-fg group-hover:text-foreground group-hover:opacity-80",
                      )}
                    >
                      {item.category}
                    </V2Text>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer Hint with V2Text */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-[color:var(--popup-border,var(--border))] bg-muted">
          <div className="flex items-center gap-3">
            <V2Text as="span" variant="caption" className="text-muted-fg">
              ↑↓ {t("v2.universalSearch.hintNavigate", "di chuyển")}
            </V2Text>
            <V2Text as="span" variant="caption" className="text-muted-fg">
              ↵ {t("v2.universalSearch.hintOpen", "mở")}
            </V2Text>
          </div>
          <V2Text as="span" variant="caption" className="text-muted-fg">
            Esc {t("v2.universalSearch.hintClose", "đóng")}
          </V2Text>
        </div>
      </DialogContent>
    </Dialog>
  );
};
