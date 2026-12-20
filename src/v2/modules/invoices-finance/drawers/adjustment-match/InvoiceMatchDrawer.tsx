import * as React from "react";
import { Link2 } from "lucide-react";
import {
  V2AlertBanner,
  V2Loading,
  V2StandardDrawer,
  V2Text,
} from "@/v2/shared/components";
import type { DrawerAction } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { InvoiceMatchScope } from "../../api/invoiceAdjustmentMatchApi";
import { useInvoiceMatchDrawer } from "./InvoiceMatchDrawer.hook";
import { InvoiceMatchList } from "./InvoiceMatchList";
import { InvoiceMatchPicker } from "./InvoiceMatchPicker";
import { InvoiceMatchPreview } from "./InvoiceMatchPreview";

const K = "v2.invoices.adjustmentMatch";

export interface InvoiceMatchDrawerProps {
  onClose: () => void;
  scope: InvoiceMatchScope;
  /** Hóa đơn điều chỉnh đưa lên đầu danh sách */
  focusId?: string;
}

/**
 * Ghép hóa đơn điều chỉnh vào hóa đơn gốc (mount khi mở): hệ thống gợi ý, kế toán chọn, xem trước rồi ghép.
 */
export const InvoiceMatchDrawer: React.FC<InvoiceMatchDrawerProps> = ({
  onClose,
  scope,
  focusId,
}) => {
  const { t } = useV2Translation();
  const s = useInvoiceMatchDrawer(scope, focusId);
  const { preview } = s;

  const actions: DrawerAction[] = preview.open
    ? [
        {
          label: t(`${K}.back`, "Quay lại"),
          variant: "outline",
          disabled: s.matching,
          onClick: preview.back,
        },
        {
          label: t(`${K}.submit`, { count: s.count }),
          variant: "primary",
          loading: s.matching,
          disabled: !s.canSubmit,
          onClick: () => void s.submit(),
        },
      ]
    : [
        {
          label: t(`${K}.close`, "Đóng"),
          variant: "outline",
          onClick: onClose,
        },
        {
          label: t(`${K}.preview`, { count: s.count }),
          variant: "primary",
          loading: preview.loading,
          disabled: s.count === 0 || s.overLimit,
          onClick: preview.start,
        },
      ];

  const content = () => {
    if (s.error)
      return (
        <V2AlertBanner>
          {extractV2ApiError(s.error, t(`${K}.loadFailed`))}
        </V2AlertBanner>
      );
    if (s.loading)
      return <V2Loading className="py-6" text={t(`${K}.loading`)} />;
    if (preview.error)
      return (
        <V2AlertBanner>
          {extractV2ApiError(preview.error, t(`${K}.previewFailed`))}
        </V2AlertBanner>
      );
    if (preview.result)
      return (
        <InvoiceMatchPreview
          balances={preview.result.balances}
          issues={preview.result.issues}
        />
      );
    return <InvoiceMatchList state={s} />;
  };

  return (
    <>
      <V2StandardDrawer
        open
        mode="view"
        onClose={onClose}
        title={t(`${K}.title`, "Ghép hóa đơn điều chỉnh")}
        subtitle={t(
          scope.direction === "OUT" ? `${K}.subtitleOut` : `${K}.subtitleIn`,
        )}
        icon={<Link2 className="h-5 w-5" />}
        layout="1-column"
        size="lg"
        actions={actions}
        leftPanel={
          <div className="flex flex-col gap-4">
            <V2Text variant="body-sm" color="muted">
              {t(`${K}.hint`)}
            </V2Text>
            {content()}
          </div>
        }
      />
      {s.picking && (
        <InvoiceMatchPicker
          adjusting={s.picking.adjusting}
          onPick={s.pickOriginal}
          onClose={s.closePicker}
        />
      )}
    </>
  );
};
InvoiceMatchDrawer.displayName = "InvoiceMatchDrawer";
