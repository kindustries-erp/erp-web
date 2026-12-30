import type * as React from "react";
import { useState } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import {
  GarageReconciliationTable,
  type GarageCaseDocumentRef,
  type GarageCaseSettlementState,
  type GarageInvoicePickerProps,
  type GarageSettlementReleaseTarget,
} from "@/v2/core/cases-garage";
import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageCaseOutInvoiceLink } from "./GarageCaseOutInvoiceLink";
import { GarageCaseReleaseDialog } from "./GarageCaseReleaseDialog";
import { GarageCaseSettleDialog } from "./GarageCaseSettleDialog";
import { useSettlementDocuments } from "./useSettlementDocuments";

export interface GarageCaseSettlementPanelProps {
  caseId: string;
  query: Pick<
    UseQueryResult<GarageCaseSettlementState>,
    "data" | "error" | "isPending"
  >;
  onOpenDocument: (document: GarageCaseDocumentRef) => void;
  InvoicePicker?: React.ComponentType<GarageInvoicePickerProps>;
}

type OpenDialog = {
  debtId: string;
  /** Có là đang gỡ chứng từ, không có là đang thu, chi hoặc bổ sung. */
  release?: GarageSettlementReleaseTarget;
};

/** Các khoản của phiếu và hai cửa sổ thao tác: thu chi, bổ sung; gỡ, hủy. */
export function GarageCaseSettlementPanel({
  caseId,
  query,
  onOpenDocument,
  InvoicePicker,
}: GarageCaseSettlementPanelProps) {
  const { t } = useV2Translation();
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const openDocument = useSettlementDocuments(caseId, onOpenDocument);
  const { data } = query;

  if (query.error && !data) {
    return (
      <V2Text variant="caption" color="destructive" role="alert">
        {t("v2.garageCaseSettlement.loadFailed")}
      </V2Text>
    );
  }
  if (!data) return <V2Skeleton className="h-32 w-full" />;

  const line = dialog && data.lines.find((l) => l.debtId === dialog.debtId);
  const close = () => setDialog(null);
  return (
    <>
      {data.needsOutInvoice && (
        <GarageCaseOutInvoiceLink
          caseId={caseId}
          InvoicePicker={InvoicePicker}
        />
      )}
      <GarageReconciliationTable
        data={data}
        onAction={({ debtId }) => setDialog({ debtId })}
        onRelease={({ debtId }, release) => setDialog({ debtId, release })}
        openDocument={openDocument}
      />
      {line &&
        (dialog.release ? (
          <GarageCaseReleaseDialog
            caseId={caseId}
            line={line}
            target={dialog.release}
            onClose={close}
          />
        ) : (
          <GarageCaseSettleDialog
            caseId={caseId}
            line={line}
            permissions={data.permissions}
            onClose={close}
          />
        ))}
    </>
  );
}
