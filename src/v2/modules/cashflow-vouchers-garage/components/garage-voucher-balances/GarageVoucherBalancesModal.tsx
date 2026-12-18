import * as React from "react";
import type { FlowBalance } from "@/v2/shared/api/flowResult";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { V2FlowBalances } from "@/v2/shared/components/organisms/v2-flow-balances";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../garageCashflow.locale";

/** Phiếu vừa ghi và các khoản nợ nó làm thay đổi. */
export interface GarageVoucherBalancesResult {
  voucherCode: string;
  balances: FlowBalance[];
}

export interface GarageVoucherBalancesModalProps {
  /** null thì đóng. */
  result: GarageVoucherBalancesResult | null;
  onClose: () => void;
}

/** Số dư nợ của các phiếu dịch vụ sau khi lưu, xác nhận thu chi hoặc hủy một phiếu. */
export const GarageVoucherBalancesModal: React.FC<
  GarageVoucherBalancesModalProps
> = ({ result, onClose }) => {
  const { t } = useV2Translation();
  const k = (key: string, options?: Record<string, unknown>) =>
    t(`v2.garageCashflow.balances.${key}`, options);
  return (
    <V2Modal
      open={!!result}
      onOpenChange={(open) => !open && onClose()}
      title={k("title")}
      description={k("subtitle", { code: result?.voucherCode ?? "" })}
      size="xl"
      className="z-[700]"
      overlayClassName="z-[699]"
      footer={
        <V2Button type="button" onClick={onClose}>
          {t("v2.common.close", "Đóng")}
        </V2Button>
      }
    >
      <div data-testid="garage-voucher-balances">
        <V2FlowBalances
          balances={result?.balances ?? []}
          labels={{
            document: k("document"),
            total: k("total"),
            used: k("used"),
            adding: k("adding"),
            remaining: k("remaining"),
          }}
        />
      </div>
    </V2Modal>
  );
};
GarageVoucherBalancesModal.displayName = "GarageVoucherBalancesModal";
