import * as React from "react";
import {
  V2Button,
  V2FormField,
  V2Modal,
  V2PhoneInput,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { isV2PhoneComplete } from "@/v2/shared/utils/v2Phone";
import { useCreateOptOutMutation } from "../../../api/mutations/useCustomerCareMutations";
import { careKey } from "../care-tables/careColumns.shared";

export interface CareOptOutCreateModalProps {
  open: boolean;
  onClose: () => void;
}

/** Nhân viên thêm số không nhận tin. */
export function CareOptOutCreateModal({
  open,
  onClose,
}: CareOptOutCreateModalProps) {
  const { t } = useV2Translation();
  const o = (key: string, fallback: string) =>
    t(careKey(`optOut.${key}`), fallback);
  const [phone, setPhone] = React.useState("");
  const [reason, setReason] = React.useState("");
  const close = () => {
    setPhone("");
    setReason("");
    onClose();
  };
  const create = useCreateOptOutMutation(t, close);

  return (
    <V2Modal
      open={open}
      onOpenChange={(v) => !v && close()}
      title={o("createTitle", "Thêm số không nhận tin")}
      size="md"
      footer={
        <>
          <V2Button variant="outline" onClick={close}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button
            data-testid="care-opt-out-create-submit"
            isLoading={create.isPending}
            disabled={!isV2PhoneComplete(phone)}
            onClick={() => create.mutate({ phoneLocal: phone, reason })}
          >
            {o("create", "Thêm")}
          </V2Button>
        </>
      }
    >
      <V2Stack gap="sm">
        <V2Text as="label" className="text-sm font-medium">
          {o("phone", "Số điện thoại")}
        </V2Text>
        <V2PhoneInput value={phone} onChange={setPhone} />
        <V2FormField
          type="textarea"
          label={o("reason", "Lý do")}
          rows={2}
          value={reason}
          onChange={(v: string) => setReason(v)}
        />
      </V2Stack>
    </V2Modal>
  );
}
