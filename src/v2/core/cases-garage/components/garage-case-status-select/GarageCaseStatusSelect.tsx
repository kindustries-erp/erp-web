import * as React from "react";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseOrigin } from "../../cases";
import type { GarageCaseStatus } from "../../kanban/garageCaseKanban.type";
import { allowedStatuses } from "../../workshop/garageWorkshop.track";
import "../../garageCases.locale";

/** Thứ tự hiển thị trạng thái, theo luồng xưởng. */
const STATUS_ORDER: readonly GarageCaseStatus[] = [
  "INTAKE",
  "QUOTED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];

export interface GarageCaseStatusSelectProps {
  status: GarageCaseStatus;
  origin: GarageCaseOrigin;
  onChange: (status: GarageCaseStatus) => void;
  /** Đang gửi đổi trạng thái: khóa ô. */
  saving?: boolean;
}

/**
 * Ô đổi trạng thái phiếu cạnh mã phiếu: chỉ hiện trạng thái chuyển được (xe ERP theo bảng chuyển, xe KGara tự do).
 * Chọn Hủy thì hỏi xác nhận trước khi gửi.
 */
export function GarageCaseStatusSelect({
  status,
  origin,
  onChange,
  saving,
}: GarageCaseStatusSelectProps) {
  const { t } = useV2Translation();
  const [confirmCancel, setConfirmCancel] = React.useState(false);
  const allowed = allowedStatuses({ origin, status }, true);
  const label = (s: GarageCaseStatus) =>
    t(`v2.garageCases.workshop.status.${s}`, s);
  const k = (key: string, fallback: string) =>
    t(`v2.garageCases.statusSelect.${key}`, fallback);

  const pick = (next: string | null) => {
    if (!next || next === status) return;
    if (next === "CANCELLED") setConfirmCancel(true);
    else onChange(next as GarageCaseStatus);
  };

  return (
    <>
      <V2Combobox
        aria-label={k("label", "Trạng thái phiếu")}
        className="h-7 w-36 text-xs"
        searchable={false}
        value={status}
        options={STATUS_ORDER.filter((s) => allowed.has(s)).map((s) => ({
          value: s,
          label: label(s),
        }))}
        onValueChange={pick}
        disabled={saving || allowed.size <= 1}
      />
      <V2ConfirmModal
        open={confirmCancel}
        title={k("confirmCancelTitle", "Hủy phiếu dịch vụ?")}
        message={k(
          "confirmCancelMessage",
          "Phiếu chuyển sang trạng thái Hủy. Có thể mở lại về Tiếp nhận sau.",
        )}
        confirmLabel={k("confirmCancel", "Hủy phiếu")}
        cancelLabel={k("keep", "Giữ nguyên")}
        variant="danger"
        onConfirm={() => {
          setConfirmCancel(false);
          onChange("CANCELLED");
        }}
        onCancel={() => setConfirmCancel(false)}
        onOpenChange={(open) => !open && setConfirmCancel(false)}
      />
    </>
  );
}
