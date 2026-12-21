import { useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import {
  GarageCaseEinvoiceRole,
  GarageCaseEinvoiceStatus,
  liveGarageCaseEinvoiceDraft,
} from "@/v2/core/cases-garage";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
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
import { GarageCaseEinvoiceRoleRow } from "./GarageCaseEinvoiceRoleRow";
import { openPendingPdfTab, showEinvoicePdf } from "./garageCaseEinvoicePdf";

const ROLES = [GarageCaseEinvoiceRole.CUSTOMER, GarageCaseEinvoiceRole.INSURER];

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
  const roles = ROLES.filter(
    (role) =>
      available.includes(role) || items.some((d) => d.buyerRole === role),
  );

  return (
    <V2Stack gap="xs" data-testid="garage-case-einvoice-panel">
      <div className="flex items-center justify-between gap-2">
        {hideTitle ? <span /> : <V2Text variant="label">{tr("title")}</V2Text>}
        {query.data?.extraData.portalUrl && (
          <V2Button size="sm" variant="ghost" asChild>
            <a
              href={query.data.extraData.portalUrl}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink className="h-4 w-4" />
              {tr("portal")}
            </a>
          </V2Button>
        )}
      </div>
      {query.isSuccess && roles.length === 0 && (
        <V2Text variant="caption" color="muted">
          {tr("empty")}
        </V2Text>
      )}
      {roles.map((role) => (
        <GarageCaseEinvoiceRoleRow
          key={role}
          role={role}
          draft={liveGarageCaseEinvoiceDraft(items, role)}
          lastFailed={items.find(
            (d) =>
              d.buyerRole === role &&
              d.status === GarageCaseEinvoiceStatus.FAILED,
          )}
          canCreate={available.includes(role)}
          canUpdate={canUpdate}
          busy={actions.isBusy}
          onPreview={() => withPdfTab(() => actions.preview(role))}
          onCreate={() => setConfirmRole(role)}
          onPdf={(draftId) => withPdfTab(() => actions.pdf(draftId))}
          onRefresh={actions.refresh}
        />
      ))}
      <V2ConfirmModal
        open={Boolean(confirmRole)}
        title={tr("confirmTitle")}
        message={tr("confirmMessage", {
          role: confirmRole ? tr(`role.${confirmRole}`).toLowerCase() : "",
        })}
        confirmLabel={tr("confirm")}
        cancelLabel={tr("cancel")}
        isLoading={actions.isBusy}
        onConfirm={() => confirmRole && actions.create(confirmRole)}
        onCancel={() => setConfirmRole(undefined)}
      />
    </V2Stack>
  );
}
