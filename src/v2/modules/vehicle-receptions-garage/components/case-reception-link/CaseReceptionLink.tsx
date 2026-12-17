import * as React from "react";
import { ReceptionStatusBadge } from "@/v2/core/vehicle-receptions";
import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2LinkedDocument } from "@/v2/shared/components/molecules/v2-linked-document";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useCaseReceptionQuery } from "../../api/queries/useCaseReceptionQuery";
import { useOpenLinkedReception } from "../../hooks/useOpenLinkedReception";
import "../../receptionsGarage.locale";

export interface CaseReceptionLinkProps {
  caseId: string;
  /** Phiếu dịch vụ đang sửa: không cho chuyển sang phiếu tiếp nhận để khỏi mất dữ liệu chưa lưu. */
  editing?: boolean;
}

/** Phiếu tiếp nhận đã gắn với phiếu dịch vụ, dùng trong Thông tin chung của drawer phiếu dịch vụ. */
export const CaseReceptionLink: React.FC<CaseReceptionLinkProps> = ({
  caseId,
  editing = false,
}) => {
  const { t } = useV2Translation();
  const { data: reception, isError, isPending } = useCaseReceptionQuery(caseId);
  const openReception = useOpenLinkedReception(caseId);
  if (isPending)
    return (
      <V2Skeleton
        className="inline-block h-4 w-28"
        data-testid="case-reception-link-loading"
      />
    );
  if (isError)
    return (
      <V2Text as="span" variant="caption" color="muted">
        {t("v2.receptionsGarage.link.loadFailed")}
      </V2Text>
    );
  if (!reception) return <>—</>;
  return (
    <V2LinkedDocument
      code={reception.receptionNo}
      status={<ReceptionStatusBadge status={reception.status} />}
      onOpen={editing ? undefined : () => openReception(reception.id)}
      data-testid="case-reception-link"
    />
  );
};
CaseReceptionLink.displayName = "CaseReceptionLink";
