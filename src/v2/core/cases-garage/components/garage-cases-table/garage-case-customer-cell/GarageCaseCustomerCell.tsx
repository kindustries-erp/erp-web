import { V2CopyButton, V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseListItem } from "../../../cases";

export interface GarageCaseCustomerCellProps {
  item: Pick<GarageCaseListItem, "customerName">;
}

const COPY_CLASS =
  "h-4 w-4 shrink-0 opacity-0 group-hover/line:opacity-100 focus-visible:opacity-100";

/**
 * Chỉ tên khách (danh mục). Tên in trên phiếu là cột riêng; bộ lọc cột vẫn tìm theo tên hoặc mã
 * (khóa `customer` phía API gộp `tên (mã)`).
 */
export function GarageCaseCustomerCell({ item }: GarageCaseCustomerCellProps) {
  const { t } = useV2Translation();
  const name = item.customerName?.trim() || "";
  if (!name) {
    return (
      <V2Text as="span" variant="caption" color="muted">
        —
      </V2Text>
    );
  }
  return (
    <V2Stack className="flex-row items-center gap-1 group/line min-w-0 w-full">
      <V2Text
        as="span"
        variant="caption"
        weight="semibold"
        truncate
        title={name}
      >
        {name}
      </V2Text>
      <V2CopyButton
        value={name}
        label={t("v2.garageCases.cells.copyName", "Sao chép tên khách")}
        className={COPY_CLASS}
      />
    </V2Stack>
  );
}
