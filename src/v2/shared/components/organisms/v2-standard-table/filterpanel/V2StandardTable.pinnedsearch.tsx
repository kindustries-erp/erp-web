import * as React from "react";
import { V2Button, V2Icon, V2Text, X } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface V2TablePinnedSearchProps {
  value: string;
  onClear: () => void;
}

/** Từ khóa đang tìm, đứng cùng hàng bộ lọc để người dùng thấy nó cũng là một điều kiện. */
export const V2TablePinnedSearch: React.FC<V2TablePinnedSearchProps> = ({
  value,
  onClear,
}) => {
  const { t } = useV2Translation();
  return (
    <div
      data-testid="pinned-search"
      className="inline-flex h-8 max-w-72 shrink-0 items-stretch overflow-hidden rounded-lg border border-primary/40 bg-primary/5"
    >
      <span className="flex min-w-0 items-center gap-1 pl-2.5">
        <V2Text as="span" variant="caption" className="shrink-0">
          {t("v2.table.searchKeyword")}:
        </V2Text>
        <V2Text
          as="span"
          variant="caption"
          weight="medium"
          truncate
          className="text-foreground"
        >
          {`"${value}"`}
        </V2Text>
      </span>
      <V2Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={t("v2.table.clearKeyword")}
        onClick={onClear}
        className="h-full w-7 rounded-none text-muted-fg hover:bg-destructive/10 hover:text-destructive"
      >
        <V2Icon icon={X} size={12} />
      </V2Button>
    </div>
  );
};
V2TablePinnedSearch.displayName = "V2TablePinnedSearch";
