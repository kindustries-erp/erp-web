import * as React from "react";
import { FileClock } from "lucide-react";
import { V2Text, type V2ModuleTab } from "@/v2/shared/components";
import { v2ColumnPreferencesStorage } from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { resetV2TableUrl } from "@/v2/shared/utils/v2TableUrl";
import { openPendingPdfTab, showBase64Pdf } from "@/v2/shared/utils/v2PdfTab";
import {
  useEinvoiceDraftList,
  useEinvoiceDraftMutations,
} from "../api/queries/useEinvoiceDrafts";
import {
  EinvoiceDraftStatus,
  type EinvoiceDraftRow,
} from "../domain/einvoiceDraft.type";
import "../locales/einvoiceDrafts.locale";
import { buildEinvoiceDraftColumns } from "./einvoiceDrafts.columns";
import { buildEinvoiceDraftRowActions } from "./einvoiceDrafts.row-actions";

export const EINVOICE_DRAFTS_TAB = "drafts";
const ALL = "all";
const FILTERS = [
  EinvoiceDraftStatus.SENT,
  EinvoiceDraftStatus.ISSUED,
  EinvoiceDraftStatus.FAILED,
];

/** Hộp đang mở: form nhập tay (có `draft` là cập nhật) hoặc hộp nháp của phiếu garage. */
export type EinvoiceDraftOverlay =
  | { kind: "form"; draft?: EinvoiceDraftRow }
  | { kind: "garage"; target: { caseId: string; caseCode: string } | null };

export interface UseEinvoiceDraftsTabOptions {
  /** Tầng app có ghép hộp nháp của phiếu garage. */
  hasGarage: boolean;
  onOpenInvoice: (invoiceId: string) => void;
}

/** Tab Hóa đơn nháp của `/invoices-finance`: nháp nhập tay và nháp từ chứng từ khác. */
export function useEinvoiceDraftsTab({
  hasGarage,
  onOpenInvoice,
}: UseEinvoiceDraftsTabOptions) {
  const { t } = useV2Translation();
  const tr = (key: string, options?: Record<string, unknown>) =>
    t(`v2.einvoiceDrafts.${key}`, options);
  const collection = V2ErpResource.INVOICES;
  const canCreate = useV2HasPermission({
    collection,
    action: V2ErpAction.CREATE,
  });
  const canUpdate = useV2HasPermission({
    collection,
    action: V2ErpAction.UPDATE,
  });
  const canReadGarage = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.READ,
  });
  const [overlay, setOverlay] = React.useState<EinvoiceDraftOverlay>();
  const [statusKey, setStatusKey] = React.useState<string>(ALL);
  const { pdf, refresh, reload } = useEinvoiceDraftMutations();
  const toast = useV2ToastStore.getState().showToast;
  const onError = (error: unknown) =>
    toast({
      title: extractV2ApiError(error, tr("failed")),
      variant: "destructive",
    });

  const openPdf = (row: EinvoiceDraftRow) => {
    const tab = openPendingPdfTab();
    pdf.mutate(row.id, {
      onSuccess: (file) => showBase64Pdf(tab, file),
      onError: (error) => {
        tab?.close();
        onError(error);
      },
    });
  };
  const checkStatus = (row: EinvoiceDraftRow) =>
    refresh.mutate(row.id, {
      onSuccess: ({ status }) =>
        toast({
          title: tr("refreshed", { status: tr(`status.${status}`) }),
        }),
      onError,
    });

  const rowActions = (row: EinvoiceDraftRow) =>
    buildEinvoiceDraftRowActions(row, {
      tr,
      canUpdate,
      onPdf: openPdf,
      onRefresh: checkStatus,
      onOpenInvoice,
      onEdit: (draft) => setOverlay({ kind: "form", draft }),
      onOpenCase:
        hasGarage && canReadGarage
          ? (target) => setOverlay({ kind: "garage", target })
          : undefined,
    });

  const status = FILTERS.find((s) => s === statusKey);
  const tab: V2ModuleTab<EinvoiceDraftRow> = {
    key: EINVOICE_DRAFTS_TAB,
    label: tr("tab"),
    icon: FileClock,
    tone: "neutral",
    kind: "list",
    resetKey: statusKey,
    initialQuery: { pageSize: 20 },
    useData: (query) => {
      const { isError, ...data } = useEinvoiceDraftList(status, query);
      return {
        ...data,
        note: isError ? (
          <V2Text as="span" variant="body-sm" role="alert">
            {tr("loadFailed")}
          </V2Text>
        ) : undefined,
      };
    },
    table: {
      tableId: "finance-einvoice-drafts-table",
      columns: buildEinvoiceDraftColumns(tr),
      getRowKey: (row) => row.id,
      mode: "server",
      preferencesStorage: v2ColumnPreferencesStorage,
      emptyLabel: tr("empty"),
      rowActions,
      toolbar: {
        filterGroup: {
          title: tr("statusFilter"),
          items: [
            { key: ALL, label: tr("all") },
            ...FILTERS.map((s) => ({ key: s, label: tr(`status.${s}`) })),
          ],
          activeKey: statusKey,
          allKey: ALL,
          onChange: (key) => {
            setStatusKey(key);
            resetV2TableUrl(EINVOICE_DRAFTS_TAB);
          },
        },
        search: { placeholder: tr("searchPlaceholder") },
        enableFullscreen: true,
      },
    },
  };

  return {
    tab,
    overlay,
    openManual: canCreate ? () => setOverlay({ kind: "form" }) : undefined,
    openGarage:
      hasGarage && canReadGarage
        ? () => setOverlay({ kind: "garage", target: null })
        : undefined,
    /** Nháp garage tạo qua API của phiếu nên tải lại danh sách khi đóng. */
    closeOverlay: () => {
      setOverlay(undefined);
      reload();
    },
  };
}

export type EinvoiceDraftsTabState = ReturnType<typeof useEinvoiceDraftsTab>;
