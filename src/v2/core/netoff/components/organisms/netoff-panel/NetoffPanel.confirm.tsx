import * as React from "react";
import { V2Text } from "@/v2/shared/components";
import { readFlowIssues } from "@/v2/shared/api/flowResult";
import { V2AlertBanner } from "@/v2/shared/components/molecules/v2-alert-banner";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2FlowIssues } from "@/v2/shared/components/molecules/v2-flow-issues";
import { V2FlowBalances } from "@/v2/shared/components/organisms/v2-flow-balances";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { useNetoffText } from "../../../netoffText.hook";
import type { NetoffDraft } from "./NetoffPanel.hook";

/** Xác nhận cấn trừ: server chạy thử, hiện số dư sau lệnh và lỗi. Chỉ cho gửi khi không còn lỗi. */
export const NetoffConfirmModal: React.FC<{ draft: NetoffDraft }> = ({
  draft,
}) => {
  const k = useNetoffText();
  const { loading, error, balances, issues, ready } = draft.review;
  const rejected = error ? readFlowIssues(error) : [];

  return (
    <V2ConfirmModal
      open={draft.confirming}
      onOpenChange={draft.setConfirming}
      title={k("confirmTitle")}
      message={
        <div className="flex flex-col gap-3">
          <V2Text variant="body-sm" color="muted">
            {k("confirmMessage", {
              total: formatAmount(draft.summary.total),
              count: draft.lines.length,
            })}
          </V2Text>
          {loading ? (
            <V2Text variant="body-sm" color="muted" role="status">
              {k("preview.loading")}
            </V2Text>
          ) : (
            <>
              {error && rejected.length === 0 && (
                <V2AlertBanner>
                  {extractV2ApiError(error, k("preview.error"))}
                </V2AlertBanner>
              )}
              <V2FlowIssues issues={error ? rejected : issues} />
              <V2FlowBalances
                balances={balances}
                labels={{ used: k("used") }}
                typeLabels={{
                  CASHFLOW: k("preview.cashflow"),
                  INVOICE: k("preview.invoice"),
                }}
              />
            </>
          )}
        </div>
      }
      confirmLabel={k("submit")}
      cancelLabel={k("cancel")}
      confirmDisabled={!ready}
      className="z-[700] md:max-w-2xl"
      overlayClassName="z-[699]"
      onConfirm={() => void draft.submit()}
      onCancel={() => draft.setConfirming(false)}
    />
  );
};
NetoffConfirmModal.displayName = "NetoffConfirmModal";
