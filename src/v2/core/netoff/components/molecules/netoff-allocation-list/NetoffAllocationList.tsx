import * as React from "react";
import { V2Text } from "@/v2/shared/components";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "../../../netoff.locale";
import type { NetoffAllocationItem } from "../../../domain/types/netoff.types";
import type { NetoffAllocationListProps } from "./NetoffAllocationList.type";
import { NetoffAllocationRow } from "./NetoffAllocationRow";

/** Các phân bổ còn hiệu lực; gỡ phải xác nhận. */
export const NetoffAllocationList: React.FC<NetoffAllocationListProps> = ({
  items,
  canUpdate,
  busy,
  onReverse,
  onChangeAmount,
}) => {
  const { t } = useV2Translation();
  const [target, setTarget] = React.useState<NetoffAllocationItem | null>(null);
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.netoff.${key}`, v);

  if (!items.length) {
    return (
      <V2Text as="p" color="muted">
        {k("allocatedEmpty")}
      </V2Text>
    );
  }

  return (
    <>
      <ul className="flex flex-col divide-y divide-border">
        {items.map((item) => (
          <NetoffAllocationRow
            key={item.id}
            item={item}
            canUpdate={canUpdate}
            busy={busy}
            onChangeAmount={onChangeAmount}
            onAskReverse={setTarget}
          />
        ))}
      </ul>
      <V2ConfirmModal
        open={!!target}
        onOpenChange={(open) => !open && setTarget(null)}
        title={k("reverseTitle")}
        message={k("reverseMessage", {
          amount: formatAmount(target?.amount ?? 0),
          code: target?.code ?? "",
        })}
        confirmLabel={k("reverseConfirm")}
        cancelLabel={k("cancel")}
        variant="danger"
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={() => {
          if (target) onReverse(target.id);
          setTarget(null);
        }}
        onCancel={() => setTarget(null)}
      />
    </>
  );
};
NetoffAllocationList.displayName = "NetoffAllocationList";
