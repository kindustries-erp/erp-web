import type * as React from "react";
import { useState } from "react";
import {
  findGarageInvoiceLinkId,
  garageLinkedInvoiceIds,
  lockGarageNonInvoiceUnlinks,
  resolveGarageAddLink,
  resolveGarageDocumentFromNode,
  type GarageCaseDocumentRef,
  type GarageInvoicePickerProps,
  type GarageInvoicePickerSelection,
} from "@/v2/core/cases-garage";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DocumentTraceability } from "@/v2/shared/components/organisms/v2-document-traceability";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  useCaseLinkedInvoicesQuery,
  useCaseSettlementsQuery,
  useCaseTraceabilityQuery,
} from "../../api/queries/useCaseDetailQueries";
import { useCaseLinkedInvoiceMutations } from "../../api/queries/useCaseLinkedInvoiceMutations";

export interface GarageCaseLinkedDocsPanelProps {
  caseId: string;
  /** Chỉ bật thao tác ghép/gỡ liên kết khi drawer đang ở chế độ chỉnh sửa */
  editing?: boolean;
  onOpenDocument: (document: GarageCaseDocumentRef) => void;
  /** Hộp chọn hóa đơn, ghép từ tầng app; không có thì không gắn thêm được. */
  InvoicePicker?: React.ComponentType<GarageInvoicePickerProps>;
}

const toast = (title: string, variant: "success" | "destructive" | "warning") =>
  useV2ToastStore.getState().showToast({ title, variant });

/**
 * Sơ đồ chứng từ liên kết. Có quyền thì gắn thêm hoặc gỡ hóa đơn; khoản thu chi chỉ xem
 * (thanh toán đi qua phiếu thu chi garage V2).
 */
export function GarageCaseLinkedDocsPanel({
  caseId,
  editing = false,
  onOpenDocument,
  InvoicePicker,
}: GarageCaseLinkedDocsPanelProps) {
  const { t } = useV2Translation();
  const tr = (key: string, options?: Record<string, unknown>) =>
    t(`v2.garageCasesPage.drawer.linkInvoice.${key}`, options);
  const graph = useCaseTraceabilityQuery(caseId);
  const settlements = useCaseSettlementsQuery(caseId);
  const invoices = useCaseLinkedInvoicesQuery(caseId);
  const canLink = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.UPDATE,
  });
  const canUnlink = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.DELETE,
  });
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState<GarageInvoicePickerSelection | null>(
    null,
  );
  const fail = (error: unknown) =>
    toast(extractV2ApiError(error, tr("failed")), "destructive");
  const mutations = useCaseLinkedInvoiceMutations(caseId, {
    onLinked: (result) => {
      const invoiceNo = picked?.invoiceNo ?? "";
      if (result.skippedInvoiceIds.length > 0)
        toast(tr("skipped", { invoiceNo }), "warning");
      else toast(tr("linked", { invoiceNo }), "success");
    },
    onUnlinked: () => toast(tr("unlinked"), "success"),
    onError: fail,
  });

  if (graph.error && !graph.data) {
    return (
      <V2Text variant="caption" color="muted" role="alert">
        {t("v2.garageCasesPage.drawer.graphFailed")}
      </V2Text>
    );
  }

  const linked = invoices.data?.items ?? [];
  const editActive = Boolean(editing);
  const addAllowed = editActive && canLink && Boolean(InvoicePicker);
  const unlinkAllowed = editActive && canUnlink;

  const handleAddLink: React.ComponentProps<
    typeof V2DocumentTraceability
  >["onAddLink"] = (stageKey, docType) => {
    const action = resolveGarageAddLink(stageKey, docType);
    if (action === "ADD_INVOICE") setPicking(true);
    else if (action === "ADD_SETTLEMENT") toast(tr("onlyInvoice"), "warning");
    else toast(tr("unsupported"), "warning");
  };

  const handleUnlink = async (
    node: Parameters<typeof findGarageInvoiceLinkId>[0],
  ) => {
    const linkId = findGarageInvoiceLinkId(node, linked);
    if (!linkId) {
      toast(tr("onlyInvoice"), "warning");
      return;
    }
    // Lỗi đã báo qua `onError`; nuốt ở đây để hộp xác nhận của sơ đồ đóng gọn.
    await mutations.unlinkAsync(linkId).catch(() => undefined);
  };

  const select = (invoice: GarageInvoicePickerSelection) => {
    setPicked(invoice);
    mutations.link([{ invoiceId: invoice.id, linkType: invoice.direction }]);
  };

  return (
    <>
      <V2DocumentTraceability
        rootId={caseId}
        graphData={graph.data ? lockGarageNonInvoiceUnlinks(graph.data) : null}
        editMode={addAllowed || unlinkAllowed}
        allowedDocTypes={["INVOICE"]}
        onAddLink={addAllowed ? handleAddLink : undefined}
        onUnlinkNode={unlinkAllowed ? handleUnlink : undefined}
        onOpenDocument={(node) => {
          const document = resolveGarageDocumentFromNode(
            node,
            settlements.data?.items ?? [],
            linked,
          );
          if (document) onOpenDocument(document);
        }}
      />
      {InvoicePicker && addAllowed && (
        <InvoicePicker
          open={picking}
          onClose={() => setPicking(false)}
          existingInvoiceIds={garageLinkedInvoiceIds(linked)}
          onSelect={select}
        />
      )}
    </>
  );
}
