import { useRef, useState } from "react";
import {
  GarageCaseEinvoiceRole,
  GarageCaseEinvoiceStatus,
  formatGarageMoney,
  garageCaseEinvoiceRoles,
  liveGarageCaseEinvoiceDraft,
  type GarageCaseEinvoiceDraft,
} from "@/v2/core/cases-garage";
import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  useCaseEinvoiceDraftMutations,
  useCaseEinvoiceDraftsQuery,
} from "../../api/queries/useCaseEinvoiceDrafts";
import "../../garageCaseEinvoice.locale";
import { GarageCaseEinvoiceReplaceModal } from "./GarageCaseEinvoiceReplaceModal";
import {
  GarageCaseEinvoiceRoleRow,
  type GarageCaseEinvoicePending,
} from "./GarageCaseEinvoiceRoleRow";
import { openPendingPdfTab, showEinvoicePdf } from "./garageCaseEinvoicePdf";

export interface GarageCaseEinvoicePanelProps {
  caseId: string;
  /** Ẩn tiêu đề khi khung chứa đã có (ví dụ hộp mở từ menu dòng). */
  hideTitle?: boolean;
}

/** Hóa đơn nháp Viettel của phiếu: mỗi bên (khách, bảo hiểm) một nháp; đã có thì mở lại nháp cũ. */
export function GarageCaseEinvoicePanel({
  caseId,
  hideTitle = false,
}: GarageCaseEinvoicePanelProps) {
  const { t } = useV2Translation();
  const tr = (key: string, options?: Record<string, unknown>) =>
    t(`v2.garageCaseEinvoice.${key}`, options);
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.UPDATE,
  });
  const [confirmRole, setConfirmRole] = useState<GarageCaseEinvoiceRole>();
  /** Nháp đang thay; giữ nguyên khi danh sách tải lại để lỗi vẫn hiện trong hộp. */
  const [replacing, setReplacing] = useState<GarageCaseEinvoiceDraft>();
  const [replaceError, setReplaceError] = useState<string>();
  const pdfTab = useRef<Window | null>(null);
  const toast = useV2ToastStore.getState().showToast;

  const query = useCaseEinvoiceDraftsQuery(caseId);
  const actions = useCaseEinvoiceDraftMutations(caseId, {
    onCreated: ({ created }) => {
      setConfirmRole(undefined);
      toast({
        title: tr(created ? "created" : "existed"),
        variant: created ? "success" : "default",
      });
    },
    onPdf: (pdf) => {
      showEinvoicePdf(pdfTab.current, pdf);
      pdfTab.current = null;
    },
    onError: (error) => {
      setConfirmRole(undefined);
      pdfTab.current?.close();
      pdfTab.current = null;
      toast({
        title: extractV2ApiError(error, tr("failed")),
        variant: "destructive",
      });
    },
  });
  const openReplace = (draft?: GarageCaseEinvoiceDraft) => {
    setReplaceError(undefined);
    setReplacing(draft);
  };
  const confirmReplace = (draft: GarageCaseEinvoiceDraft) => {
    setReplaceError(undefined);
    actions.replace(draft.id, {
      onSuccess: ({ created }) => {
        openReplace(undefined);
        toast({
          title: tr(created ? "replaced" : "existed"),
          variant: created ? "success" : "default",
        });
      },
      onError: (error) =>
        setReplaceError(extractV2ApiError(error, tr("failed"))),
    });
  };
  const withPdfTab = (run: () => void) => {
    pdfTab.current = openPendingPdfTab();
    run();
  };

  if (query.isError)
    return (
      <V2Text variant="caption" color="destructive" role="alert">
        {tr("loadFailed")}
      </V2Text>
    );
  const items = query.data?.items ?? [];
  const available = query.data?.extraData.availableRoles ?? [];
  const blockedReason = query.data?.extraData.blockedReason;
  const roles = garageCaseEinvoiceRoles(query.data);
  const proposalOf = (role?: GarageCaseEinvoiceRole) =>
    query.data?.extraData.proposals?.find((p) => p.buyerRole === role);
  const confirming = proposalOf(confirmRole);
  const pendingOf = (
    role: GarageCaseEinvoiceRole,
    draftId?: string,
  ): GarageCaseEinvoicePending | undefined => {
    const { pending } = actions;
    if (pending.create === role) return "create";
    if (pending.preview === role) return "preview";
    if (!draftId) return undefined;
    if (pending.pdf === draftId) return "pdf";
    return pending.refresh === draftId ? "refresh" : undefined;
  };

  return (
    <V2Stack gap="sm" data-testid="garage-case-einvoice-panel">
      {!hideTitle && <V2Text variant="label">{tr("title")}</V2Text>}
      {query.isPending && (
        <V2Skeleton className="h-48 w-full" data-testid="einvoice-loading" />
      )}
      {query.isSuccess && (blockedReason || roles.length === 0) && (
        <V2Text variant="caption" color="muted">
          {blockedReason ?? tr("empty")}
        </V2Text>
      )}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,28rem),1fr))] gap-3 empty:hidden">
        {roles.map((role) => {
          const draft = liveGarageCaseEinvoiceDraft(items, role);
          return (
            <GarageCaseEinvoiceRoleRow
              key={role}
              role={role}
              draft={draft}
              lastFailed={items.find(
                (d) =>
                  d.buyerRole === role &&
                  d.status === GarageCaseEinvoiceStatus.FAILED,
              )}
              proposal={proposalOf(role)}
              portalUrl={query.data?.extraData.portalUrl}
              canCreate={available.includes(role)}
              canUpdate={canUpdate}
              busy={actions.isBusy}
              pending={pendingOf(role, draft?.id)}
              onPreview={() => withPdfTab(() => actions.preview(role))}
              onCreate={() => setConfirmRole(role)}
              onPdf={(draftId) => withPdfTab(() => actions.pdf(draftId))}
              onRefresh={actions.refresh}
              onReplace={openReplace}
            />
          );
        })}
      </div>
      <V2ConfirmModal
        open={Boolean(confirmRole)}
        title={tr("confirmTitle")}
        message={tr("confirmMessage", {
          buyer: confirming?.summary?.buyerName ?? "",
          amount: formatGarageMoney(confirming?.summary?.totalAmountWithTax),
        })}
        confirmLabel={tr("confirm")}
        cancelLabel={tr("cancel")}
        isLoading={actions.isBusy}
        onConfirm={() => confirmRole && actions.create(confirmRole)}
        onCancel={() => setConfirmRole(undefined)}
      />
      {replacing && (
        <GarageCaseEinvoiceReplaceModal
          draft={replacing}
          proposal={proposalOf(replacing.buyerRole)}
          error={replaceError}
          isLoading={actions.pending.replace === replacing.id}
          onConfirm={() => confirmReplace(replacing)}
          onClose={() => openReplace(undefined)}
        />
      )}
    </V2Stack>
  );
}
