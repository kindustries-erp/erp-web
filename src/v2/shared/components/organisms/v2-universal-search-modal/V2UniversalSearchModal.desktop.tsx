import React from "react";
import { Search } from "lucide-react";
import { cn } from "@/v2/shared/utils/cn";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { Dialog, DialogContent, DialogTitle } from "@/v2/shared/ui/dialog";
import { V2Input, V2Text } from "@/v2/shared/components/atoms";
import { V2UniversalSearchResultRow } from "./V2UniversalSearchResultRow";
import { V2UniversalSearchGroupHeader } from "./V2UniversalSearchGroupHeader";
import type { V2UniversalSearchViewProps } from "./V2UniversalSearchModal.type";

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
  onOpenFloatingCalculator,
  copiedCalculator,
  inputRef,
}) => {
  const { t } = useV2Translation();

  return (
    <Dialog open={open} modal={false} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        hideCloseButton
        hideOverlay
        onCloseAutoFocus={(e) => e.preventDefault()}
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

        {/* Results List: tiêu đề nhóm khi đổi section; selectedIndex tính trên danh sách phẳng */}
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
            results.map((item, idx) => {
              const showHeader =
                Boolean(item.section) &&
                (idx === 0 || results[idx - 1].section !== item.section);
              return (
                <React.Fragment key={item.id}>
                  {showHeader && item.section && (
                    <V2UniversalSearchGroupHeader section={item.section} />
                  )}
                  <V2UniversalSearchResultRow
                    item={item}
                    isSelected={idx === selectedIndex}
                    copiedCalculator={copiedCalculator}
                    onSelect={handleSelect}
                    onOpenFloatingCalculator={onOpenFloatingCalculator}
                    onHover={() => setSelectedIndex(idx)}
                  />
                </React.Fragment>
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
