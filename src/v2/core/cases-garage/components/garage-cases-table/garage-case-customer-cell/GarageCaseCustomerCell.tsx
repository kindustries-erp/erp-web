import { V2Badge, V2CopyButton, V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageVoucherNameText } from "../../../customer";
import type { GarageCaseListItem } from "../../../cases";

export interface GarageCaseCustomerCellProps {
  item: Pick<
    GarageCaseListItem,
    "customerName" | "customerCode" | "voucherCustomerName" | "accountKey"
  >;
}

const COPY_CLASS =
  "h-4 w-4 opacity-0 group-hover/line:opacity-100 focus-visible:opacity-100";

/**
 * Tên, tên trên phiếu (khi khác) và mã khách kèm tài khoản KGara.
 * Cùng mã ở hai tài khoản là hai khách khác nhau nên luôn hiện tài khoản.
 */
export function GarageCaseCustomerCell({ item }: GarageCaseCustomerCellProps) {
  const { t } = useV2Translation();
  const name = item.customerName?.trim() || "";
  const code = item.customerCode?.trim() || "";
  const voucher = item.voucherCustomerName?.trim() || "";

  if (!name && !code && !voucher) {
    return (
      <V2Text as="span" variant="caption" color="muted">
        —
      </V2Text>
    );
  }
  const accountLabel = t("v2.garageCases.cells.account", "Tài khoản KGara");
  return (
    <V2Stack className="w-full min-w-0">
      <V2Stack className="flex-row items-center gap-1 group/line min-w-0">
        <V2Text
          as="span"
          variant="caption"
          weight="semibold"
          truncate
          title={name || undefined}
        >
          {name || "—"}
        </V2Text>
        {name && (
          <V2CopyButton
            value={name}
            label={t("v2.garageCases.cells.copyName", "Sao chép tên khách")}
            className={COPY_CLASS}
          />
        )}
      </V2Stack>
      <GarageVoucherNameText customerName={name} voucherName={voucher} />
      {code && (
        <V2Stack className="flex-row items-center gap-1 group/line min-w-0">
          <V2Text
            as="span"
            variant="caption"
            color="muted"
            truncate
            className="font-mono"
          >
            {code}
          </V2Text>
          {item.accountKey && item.accountKey !== "MAIN" && (
            <V2Badge
              variant="outline"
              size="xs"
              className="shrink-0"
              title={`${accountLabel}: ${item.accountKey}`}
              data-testid="garage-case-account-badge"
            >
              {item.accountKey}
            </V2Badge>
          )}
          <V2CopyButton
            value={code}
            label={t("v2.garageCases.cells.copyCode", "Sao chép mã khách")}
            className={COPY_CLASS}
          />
        </V2Stack>
      )}
    </V2Stack>
  );
}
