import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { V2Button, V2Dropdown, V2Icon } from "@/v2/shared/components";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseOrigin } from "../../cases";
import type { GarageCaseStatus } from "../../kanban/garageCaseKanban.type";
import { allowedStatuses } from "../../workshop/garageWorkshop.track";
import { GarageCaseStatusBadge } from "../garage-case-status-badge";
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
      <V2Dropdown
        align="start"
        title={k("label", "Trạng thái phiếu")}
        trigger={
          <V2Button
            type="button"
            variant="ghost"
            size="xs"
            aria-label={k("label", "Trạng thái phiếu")}
            disabled={saving}
            className="h-auto gap-1 rounded-full px-1 py-0.5"
          >
            <GarageCaseStatusBadge status={label(status)} />
            <V2Icon icon={ChevronDown} size={12} className="text-muted-fg" />
          </V2Button>
        }
        groups={[
          {
            groupLabel:
              origin === "KGARA_SYNC"
                ? t(
                    "v2.garageCases.workshop.add.overrideHint",
                    "Chỉ đổi trên ERP, trạng thái ở KGara giữ nguyên.",
                  )
                : undefined,
            items: STATUS_ORDER.map((s) => {
              const canMove = allowed.has(s);
              return {
                key: s,
                label: label(s),
                icon:
                  s === status ? <V2Icon icon={Check} size={14} /> : undefined,
                variant:
                  s === "CANCELLED"
                    ? ("danger" as const)
                    : ("default" as const),
                disabled: s === status || !canMove,
                disabledReason: !canMove
                  ? t("v2.garageCases.workshop.error.invalidMove", {
                      defaultValue: "Không chuyển được từ {{from}} sang {{to}}",
                      from: label(status),
                      to: label(s),
                    })
                  : undefined,
                onClick: () => pick(s),
              };
            }),
          },
        ]}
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
