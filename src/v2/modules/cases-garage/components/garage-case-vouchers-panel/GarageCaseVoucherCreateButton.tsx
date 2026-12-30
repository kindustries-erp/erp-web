import { useState } from "react";
import { Plus } from "lucide-react";
import type {
  GarageCaseVoucherContext,
  GarageOtherVoucherScope,
} from "@/v2/core/cases-garage";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { GarageCaseVoucherCreateModal } from "./GarageCaseVoucherCreateModal";

export interface GarageCaseVoucherCreateButtonProps {
  caseId: string;
  /** Có thì mới tạo phiếu được (cần mã phiếu, biển số, khách để điền sẵn). */
  context?: GarageCaseVoucherContext;
  /** Có bảng đối soát theo khoản: form chỉ còn việc không làm được ở từng khoản. */
  scope?: GarageOtherVoucherScope;
}

/** Nút tạo phiếu thu chi của phiếu dịch vụ, hiện theo quyền tạo phiếu thu chi garage. */
export function GarageCaseVoucherCreateButton({
  caseId,
  context,
  scope,
}: GarageCaseVoucherCreateButtonProps) {
  const { t } = useV2Translation();
  const canCreate = useV2HasPermission({
    collection: V2ErpResource.GARAGE_CASHFLOW,
    action: V2ErpAction.CREATE,
  });
  const [creating, setCreating] = useState(false);
  if (!canCreate || !context) return null;

  return (
    <>
      <V2Button
        type="button"
        size="xs"
        variant="outline"
        className="min-h-11 md:min-h-0"
        onClick={() => setCreating(true)}
      >
        <Plus className="h-3.5 w-3.5" />
        {t(`v2.garageCaseVouchers.create.${scope ? "other" : "button"}`)}
      </V2Button>
      {creating && (
        <GarageCaseVoucherCreateModal
          caseId={caseId}
          context={context}
          scope={scope}
          onClose={() => setCreating(false)}
        />
      )}
    </>
  );
}
