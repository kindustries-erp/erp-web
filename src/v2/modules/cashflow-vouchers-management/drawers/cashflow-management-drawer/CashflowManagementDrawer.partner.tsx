import * as React from "react";
import {
  BusinessPartnerPicker,
  toPartnerSelectionPayload,
} from "@/v2/core/business-partners";
import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import "../../cashflowManagement.locale";
import { useCashflowManagementMutations } from "../../api/mutations/useCashflowManagementMutations";

export interface CashflowDrawerPartnerProps {
  recordId: string;
  /** Tiền chi trả nhà cung cấp, tiền thu từ khách hàng. */
  voucherType: "RECEIPT" | "PAYMENT";
  canUpdate: boolean;
}

/** Gắn đối tượng ngay tại tab cấn trừ khi dòng tiền chưa có. */
export const CashflowDrawerPartner: React.FC<CashflowDrawerPartnerProps> = ({
  recordId,
  voucherType,
  canUpdate,
}) => {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const { update } = useCashflowManagementMutations();
  const [value, setValue] = React.useState<string | null>(null);
  const [label, setLabel] = React.useState<string | null>(null);
  const direction = voucherType === "PAYMENT" ? "IN" : "OUT";

  const save = async () => {
    const picked = toPartnerSelectionPayload(value, direction);
    // API dòng tiền chỉ nhận đối tượng đã có trong danh mục.
    if (!("partnerId" in picked)) {
      showToast({
        title: t("v2.cashflowManagement.form.partnerNotInList"),
        variant: "destructive",
      });
      return;
    }
    try {
      await update.mutateAsync({
        id: recordId,
        payload: { partnerId: picked.partnerId },
      });
      showToast({ title: t("v2.cashflowManagement.form.saved") });
    } catch (error) {
      showToast({
        title: extractV2ApiError(
          error,
          t("v2.cashflowManagement.form.saveError"),
        ),
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <V2Text as="p" color="muted">
        {t("v2.cashflowManagement.netoff.noPartner")}
      </V2Text>
      {canUpdate && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <BusinessPartnerPicker
              direction={direction}
              value={value}
              selectedLabel={label}
              onValueChange={(next, nextLabel) => {
                setValue(next);
                setLabel(nextLabel);
              }}
            />
          </div>
          <V2Button
            size="sm"
            className="min-h-11 sm:min-h-0"
            disabled={!value}
            isLoading={update.isPending}
            onClick={() => void save()}
          >
            {t("v2.cashflowManagement.netoff.savePartner")}
          </V2Button>
        </div>
      )}
    </div>
  );
};
CashflowDrawerPartner.displayName = "CashflowDrawerPartner";
