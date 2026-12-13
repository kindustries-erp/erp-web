import * as React from "react";
import {
  BusinessPartnerPicker,
  type PartnerSelectionDirection,
} from "@/v2/core/business-partners";
import { V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../cashflowManagement.locale";

export interface CashflowDrawerPartnerProps {
  /** Tiền chi trả nhà cung cấp (`IN`), tiền thu từ khách hàng (`OUT`). */
  direction: PartnerSelectionDirection;
  canUpdate: boolean;
  value: string | null;
  label: string | null;
  onChange: (value: string | null, label: string | null) => void;
}

/** Chọn đối tượng ngay tại tab cấn trừ khi dòng tiền chưa có; nút lưu ở footer drawer. */
export const CashflowDrawerPartner: React.FC<CashflowDrawerPartnerProps> = ({
  direction,
  canUpdate,
  value,
  label,
  onChange,
}) => {
  const { t } = useV2Translation();

  return (
    <div className="flex flex-col gap-2">
      <V2Text as="p" color="muted">
        {t("v2.cashflowManagement.netoff.noPartner")}
      </V2Text>
      {canUpdate && (
        <BusinessPartnerPicker
          direction={direction}
          value={value}
          selectedLabel={label}
          onValueChange={onChange}
        />
      )}
    </div>
  );
};
CashflowDrawerPartner.displayName = "CashflowDrawerPartner";
