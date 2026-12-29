import type * as React from "react";
import { useState } from "react";
import {
  garageLinkedInvoiceIds,
  type GarageInvoicePickerProps,
} from "@/v2/core/cases-garage";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useCaseLinkedInvoicesQuery } from "../../api/queries/useCaseDetailQueries";
import { useCaseLinkedInvoiceMutations } from "../../api/queries/useCaseLinkedInvoiceMutations";

/** Phiếu xe ngoài chưa vào công nợ: gắn hóa đơn đầu ra ngay tại đây thì mới có khoản để thu. */
export function GarageCaseOutInvoiceLink({
  caseId,
  InvoicePicker,
}: {
  caseId: string;
  InvoicePicker?: React.ComponentType<GarageInvoicePickerProps>;
}) {
  const { t } = useV2Translation();
  const [picking, setPicking] = useState(false);
  const linked = useCaseLinkedInvoicesQuery(caseId).data?.items ?? [];
  const canLink = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.UPDATE,
  });
  const toast = (title: string, variant: "success" | "destructive") =>
    useV2ToastStore.getState().showToast({ title, variant });
  const { link, isSaving } = useCaseLinkedInvoiceMutations(caseId, {
    onLinked: () => toast(t("v2.garageCaseSettlement.toast.saved"), "success"),
    onError: (error) =>
      toast(
        extractV2ApiError(error, t("v2.garageCaseSettlement.toast.failed")),
        "destructive",
      ),
  });

  return (
    <V2Stack
      gap="xs"
      className="items-start rounded-lg border border-border p-3"
    >
      <V2Text variant="body-sm">
        {t("v2.garageCaseSettlement.needsOutInvoice")}
      </V2Text>
      {InvoicePicker && canLink && (
        <>
          <V2Button
            type="button"
            size="sm"
            className="min-h-11 md:min-h-0"
            isLoading={isSaving}
            onClick={() => setPicking(true)}
          >
            {t("v2.garageCaseSettlement.linkOutInvoice")}
          </V2Button>
          <InvoicePicker
            open={picking}
            onClose={() => setPicking(false)}
            existingInvoiceIds={garageLinkedInvoiceIds(linked)}
            onSelect={({ id, direction }) =>
              link([{ invoiceId: id, linkType: direction }])
            }
          />
        </>
      )}
    </V2Stack>
  );
}
