import {
  V2Badge,
  V2CopyButton,
  V2Stack,
  V2TableText,
  V2Text,
} from "@/v2/shared/components";
import type { DebtTranslate } from "./debtTable.amounts";

export interface DebtCustomerCellProps {
  t: DebtTranslate;
  name: string;
  code: string;
  accountKey?: string;
  /** Truyền khi cột là `groupLabel` (gộp theo khách) để giữ nút mở drawer chi tiết. */
  onDetailClick?: () => void;
}

const COPY_CLASS =
  "h-4 w-4 opacity-0 group-hover/line:opacity-100 focus-visible:opacity-100";

/** Tên khách hàng và mã khách hàng (kèm tài khoản KGara nếu khác MAIN), giống cột khách hàng bên phiếu DV. */
export function DebtCustomerCell({
  t,
  name,
  code,
  accountKey,
  onDetailClick,
}: DebtCustomerCellProps) {
  const cleanName = name.trim();
  const cleanCode = code.trim();

  if (!cleanName && !cleanCode) {
    return (
      <V2Text as="span" variant="caption" color="muted">
        —
      </V2Text>
    );
  }

  const accountLabel = t("v2.debts.cells.account", "Tài khoản KGara");
  return (
    <V2Stack className="w-full min-w-0">
      {onDetailClick ? (
        <V2TableText
          text={cleanName || "—"}
          enableCopy={Boolean(cleanName)}
          onDetailClick={onDetailClick}
        />
      ) : (
        <V2Stack className="flex-row items-center gap-1 group/line min-w-0">
          <V2Text as="span" variant="caption" weight="semibold" truncate>
            {cleanName || "—"}
          </V2Text>
          {cleanName && (
            <V2CopyButton
              value={cleanName}
              label={t("v2.debts.cells.copyCustomerName", "Sao chép tên khách")}
              className={COPY_CLASS}
            />
          )}
        </V2Stack>
      )}
      {cleanCode && (
        <V2Stack className="flex-row items-center gap-1 group/line min-w-0">
          <V2Text
            as="span"
            variant="caption"
            color="muted"
            truncate
            className="font-mono"
          >
            {cleanCode}
          </V2Text>
          {accountKey && accountKey !== "MAIN" && (
            <V2Badge
              variant="outline"
              size="xs"
              className="shrink-0"
              title={`${accountLabel}: ${accountKey}`}
            >
              {accountKey}
            </V2Badge>
          )}
          <V2CopyButton
            value={cleanCode}
            label={t("v2.debts.cells.copyCustomerCode", "Sao chép mã khách")}
            className={COPY_CLASS}
          />
        </V2Stack>
      )}
    </V2Stack>
  );
}
