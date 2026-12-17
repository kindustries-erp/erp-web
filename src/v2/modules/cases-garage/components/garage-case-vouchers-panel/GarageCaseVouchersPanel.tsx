import { useState } from "react";
import { Plus } from "lucide-react";
import {
  GarageCaseVoucherList,
  type GarageCaseVoucherContext,
} from "@/v2/core/cases-garage";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useCaseVouchersQuery } from "../../api/queries/useCaseVouchers";
import { GarageCaseVoucherCreateModal } from "./GarageCaseVoucherCreateModal";

export interface GarageCaseVouchersPanelProps {
  caseId: string;
  /** Có thì mới tạo phiếu được (cần mã phiếu, biển số, khách để điền sẵn). */
  context?: GarageCaseVoucherContext;
}

/** Phiếu thu chi garage V2 của phiếu dịch vụ và nút tạo phiếu (theo quyền tạo phiếu thu chi garage). */
export function GarageCaseVouchersPanel({
  caseId,
  context,
}: GarageCaseVouchersPanelProps) {
  const { t } = useV2Translation();
  const vouchers = useCaseVouchersQuery(caseId);
  const canCreate = useV2HasPermission({
    collection: V2ErpResource.GARAGE_CASHFLOW,
    action: V2ErpAction.CREATE,
  });
  const [creating, setCreating] = useState(false);

  if (vouchers.error && !vouchers.data) {
    return (
      <V2Text variant="caption" color="destructive" role="alert">
        {t("v2.garageCaseVouchers.loadFailed")}
      </V2Text>
    );
  }

  // Đang tải thì chưa hiện, tránh báo "chưa có phiếu" sai trong lúc chờ.
  if (vouchers.isPending) return null;

  const createButton =
    canCreate && context ? (
      <V2Button
        type="button"
        size="xs"
        variant="outline"
        onClick={() => setCreating(true)}
      >
        <Plus className="h-3.5 w-3.5" />
        {t("v2.garageCaseVouchers.create.button")}
      </V2Button>
    ) : null;

  return (
    <>
      <GarageCaseVoucherList
        items={vouchers.data?.items ?? []}
        outstanding={context?.outstanding}
        actions={createButton}
        data-testid="garage-case-vouchers"
      />
      {creating && context && (
        <GarageCaseVoucherCreateModal
          caseId={caseId}
          context={context}
          onClose={() => setCreating(false)}
        />
      )}
    </>
  );
}
