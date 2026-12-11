import * as React from "react";
import {
  V2Button,
  V2Modal,
  V2PhoneInput,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { isV2PhoneComplete } from "@/v2/shared/utils/v2Phone";
import { useTestSendCareMutation } from "../../../api/mutations/useCustomerCareMutations";
import type {
  CareCampaign,
  CareTestSendResult,
} from "../../../domain/customerCare";
import { careKey } from "../care-tables/careColumns.shared";

export interface CareTestSendModalProps {
  open: boolean;
  campaign: CareCampaign;
  onClose: () => void;
}

/** Gửi thử template tới SĐT trong danh sách cho phép; hiện kết quả trả về. */
export function CareTestSendModal({
  open,
  campaign,
  onClose,
}: CareTestSendModalProps) {
  const { t } = useV2Translation();
  const m = (key: string, fallback: string) =>
    t(careKey(`testSend.${key}`), fallback);
  const [phone, setPhone] = React.useState("");
  const [result, setResult] = React.useState<CareTestSendResult | null>(null);
  const send = useTestSendCareMutation(t, setResult);

  const close = () => {
    setPhone("");
    setResult(null);
    onClose();
  };

  return (
    <V2Modal
      open={open}
      onOpenChange={(o) => !o && close()}
      title={m("title", "Gửi thử tin cảm ơn")}
      description={m("description", "")}
      size="md"
      footer={
        <>
          <V2Button variant="outline" onClick={close}>
            {t("v2.common.close", "Đóng")}
          </V2Button>
          <V2Button
            data-testid="care-test-send-submit"
            isLoading={send.isPending}
            disabled={!isV2PhoneComplete(phone)}
            onClick={() => send.mutate({ key: campaign, phoneLocal: phone })}
          >
            {m("send", "Gửi thử")}
          </V2Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <V2Text as="label" className="text-sm font-medium">
          {m("phone", "Số điện thoại nhận")}
        </V2Text>
        <V2PhoneInput value={phone} onChange={setPhone} />
        {result && (
          <V2Text
            as="p"
            className="text-sm"
            data-testid="care-test-send-result"
          >
            {m("result", "Kết quả")}:{" "}
            <strong>
              {t(careKey(`messageStatus.${result.status}`), result.status)}
            </strong>
            {result.errorCode !== null && ` [${result.errorCode}]`}
            {result.errorMessage && ` ${result.errorMessage}`}
          </V2Text>
        )}
      </div>
    </V2Modal>
  );
}
