import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Textarea } from "@/v2/shared/components/atoms/v2-textarea";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ReceptionActionsController } from "./ReceptionActions.hook";
import { ReceptionConfirm } from "./ReceptionDrawer.type";

interface Props {
  actions: ReceptionActionsController;
  receptionNo: string;
}

/** Hộp xác nhận nhận xe (kèm cảnh báo thiếu ảnh), giao xe, tạo phiếu dịch vụ, hủy (bắt buộc lý do), xóa nháp. */
export const ReceptionConfirmModals: React.FC<Props> = ({
  actions: a,
  receptionNo,
}) => {
  const { t } = useV2Translation();
  const c = (key: string, values?: Record<string, string>) =>
    t(`v2.receptionsGarage.confirm.${key}`, values ?? key);
  const missing = [
    a.missing.angles.length
      ? c("missingAngles", { names: a.missing.angles.join(", ") })
      : null,
    a.missing.items.length
      ? c("missingItems", { names: a.missing.items.join(", ") })
      : null,
  ].filter((x): x is string => !!x);

  const content: Record<
    ReceptionConfirm,
    { title: string; message: React.ReactNode; label: string; danger?: boolean }
  > = {
    [ReceptionConfirm.RECEIVE]: {
      title: c("receiveTitle"),
      label: t("v2.receptionsGarage.actions.receive"),
      message: (
        <div className="flex flex-col gap-2">
          <V2Text as="p">{c("receiveMessage")}</V2Text>
          {missing.map((m) => (
            <V2Text key={m} as="p" className="text-sm text-destructive">
              {m}
            </V2Text>
          ))}
        </div>
      ),
    },
    [ReceptionConfirm.DELIVER]: {
      title: c("deliverTitle"),
      label: t("v2.receptionsGarage.actions.deliver"),
      message: c("deliverMessage"),
    },
    [ReceptionConfirm.CANCEL]: {
      title: c("cancelTitle"),
      label: t("v2.receptionsGarage.actions.cancel"),
      danger: true,
      message: (
        <V2Textarea
          aria-label={c("cancelReason")}
          placeholder={c("cancelReason")}
          rows={3}
          maxLength={1000}
          value={a.reason}
          onChange={(e) => a.setReason(e.target.value)}
        />
      ),
    },
    [ReceptionConfirm.DELETE]: {
      title: c("deleteTitle"),
      label: t("v2.receptionsGarage.actions.delete"),
      danger: true,
      message: c("deleteMessage", { no: receptionNo }),
    },
  };
  const cur = a.confirm ? content[a.confirm] : null;

  return (
    <V2ConfirmModal
      open={!!cur}
      title={cur?.title}
      message={cur?.message ?? ""}
      confirmLabel={cur?.label}
      cancelLabel={t("v2.receptionsGarage.actions.close")}
      variant={cur?.danger ? "danger" : "primary"}
      isLoading={a.running}
      confirmDisabled={
        (a.confirm === ReceptionConfirm.CANCEL && !a.reason.trim()) ||
        (a.confirm === ReceptionConfirm.RECEIVE && missing.length > 0)
      }
      onConfirm={() => void a.run()}
      onCancel={a.close}
      onOpenChange={(o) => !o && a.close()}
    />
  );
};
ReceptionConfirmModals.displayName = "ReceptionConfirmModals";
