import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type {
  CashflowDuplicateItem,
  CashflowDuplicateResult,
} from "../../../domain/types/cashflowVoucher.types";

export interface CashflowDuplicateModalProps {
  /** `null` là đóng. */
  result: CashflowDuplicateResult | null;
  saving?: boolean;
  onSaveAnyway: () => void;
  onBack: () => void;
}

const GROUPS = ["sameCase", "samePlate", "nearbyDate"] as const;
const k = (key: string) => `v2.cashflowVouchers.duplicate.${key}`;
const dmy = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");

/** Có phiếu cùng giá trị hay không (bất kỳ nhóm nào). */
export const hasCashflowDuplicates = (r: CashflowDuplicateResult) =>
  GROUPS.some((g) => r[g].total > 0);

const Item: React.FC<{ item: CashflowDuplicateItem }> = ({ item }) => (
  <V2Text variant="body-sm">
    {item.voucherCode} · {dmy(item.transDate)} · {formatAmount(item.amount)}
    {item.licensePlate ? ` · ${item.licensePlate}` : ""}
  </V2Text>
);

/** Cảnh báo có thể nhập trùng: liệt kê theo nhóm, người dùng vẫn lưu được. */
export const CashflowDuplicateModal: React.FC<CashflowDuplicateModalProps> = ({
  result,
  saving,
  onSaveAnyway,
  onBack,
}) => {
  const { t } = useV2Translation();
  return (
    <V2ConfirmModal
      open={!!result}
      title={t(k("title"))}
      variant="warning"
      confirmLabel={t(k("saveAnyway"))}
      cancelLabel={t(k("back"))}
      isLoading={saving}
      onConfirm={onSaveAnyway}
      onCancel={onBack}
      onOpenChange={(open) => !open && onBack()}
      message={
        <div className="flex flex-col gap-3" data-testid="cashflow-duplicate">
          <V2Text>{t(k("message"))}</V2Text>
          {result &&
            GROUPS.filter((g) => result[g].total > 0).map((g) => (
              <div key={g} className="flex flex-col gap-1">
                <V2Text variant="label">
                  {t(k(g))} ({result[g].total})
                </V2Text>
                {result[g].items.map((item) => (
                  <Item key={item.id} item={item} />
                ))}
              </div>
            ))}
        </div>
      }
    />
  );
};
