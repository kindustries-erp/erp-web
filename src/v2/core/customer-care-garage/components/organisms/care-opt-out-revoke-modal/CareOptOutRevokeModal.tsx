import * as React from "react";
import {
  V2ConfirmModal,
  V2FormField,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatV2Phone } from "@/v2/shared/utils/v2Phone";
import { useRevokeOptOutMutation } from "../../../api/mutations/useCustomerCareMutations";
import type { CareOptOutRow } from "../../../domain/customerCare";
import { careKey } from "../care-tables/careColumns.shared";

export interface CareOptOutRevokeModalProps {
  target: CareOptOutRow | null;
  onClose: () => void;
}

/** Xác nhận gỡ cờ; cờ do khách rút đồng ý trên Zalo bắt buộc ghi lý do (API kiểm lại). */
export function CareOptOutRevokeModal({
  target,
  onClose,
}: CareOptOutRevokeModalProps) {
  const { t } = useV2Translation();
  const o = (key: string, fallback: string) =>
    t(careKey(`optOut.${key}`), fallback);
  const [reason, setReason] = React.useState("");
  const close = () => {
    setReason("");
    onClose();
  };
  const revoke = useRevokeOptOutMutation(t, close);
  const needReason = target?.source === "ZALO_WITHDRAW";

  return (
    <V2ConfirmModal
      open={Boolean(target)}
      title={o("revokeTitle", "Gỡ cờ không nhận tin?")}
      message={
        <V2Stack gap="sm">
          <V2Text as="p" className="text-sm">
            {t(careKey("optOut.revokeMessage"), {
              defaultValue: "Gỡ cờ cho số {{phone}}?",
              phone: target?.phone ? formatV2Phone(target.phone) : "Zalo user",
            })}
          </V2Text>
          <V2FormField
            type="textarea"
            label={o("revokeReason", "Lý do gỡ")}
            required={needReason}
            rows={2}
            value={reason}
            onChange={(v: string) => setReason(v)}
          />
        </V2Stack>
      }
      confirmLabel={o("revokeConfirm", "Gỡ cờ")}
      cancelLabel={t("v2.common.cancel", "Hủy")}
      variant="danger"
      isLoading={revoke.isPending}
      confirmDisabled={needReason && !reason.trim()}
      onConfirm={() => {
        if (target) revoke.mutate({ id: target.id, reason });
      }}
      onCancel={close}
    />
  );
}
