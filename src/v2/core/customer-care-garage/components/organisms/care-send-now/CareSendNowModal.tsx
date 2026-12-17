import { V2ConfirmModal, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatV2Phone } from "@/v2/shared/utils/v2Phone";
import { useSendCareMessageNowMutation } from "../../../api/mutations/useSendCareMessageNowMutation";
import type { CareMessageRow } from "../../../domain/customerCare";
import { careKey } from "../care-tables/careColumns.shared";

/** Xác nhận "Gửi ngay" một tin đang chờ (tin ZNS có phí; API chặn ngoài khung giờ gửi). */
export function CareSendNowModal({
  target,
  onClose,
}: {
  target: CareMessageRow | null;
  onClose: () => void;
}) {
  const { t } = useV2Translation();
  const s = (key: string, fallback: string) =>
    t(careKey(`sendNow.${key}`), fallback);
  const send = useSendCareMessageNowMutation(t, onClose);

  return (
    <V2ConfirmModal
      open={Boolean(target)}
      title={s("title", "Gửi tin ngay?")}
      message={
        <div className="flex flex-col gap-2">
          <V2Text as="p" className="text-sm">
            {t(careKey("sendNow.message"), {
              defaultValue:
                "Gửi tin Zalo ngay cho {{phone}}? Tin ZNS có tính phí.",
              phone: target?.phone ? formatV2Phone(target.phone) : "—",
            })}
          </V2Text>
          <V2Text as="p" className="text-xs text-muted-foreground">
            {s(
              "note",
              "Chỉ gửi trong khung giờ của chiến dịch. Hệ thống kiểm tra lại phiếu, cờ không nhận tin và SĐT trước khi gửi.",
            )}
          </V2Text>
        </div>
      }
      confirmLabel={s("confirm", "Gửi ngay")}
      cancelLabel={t("v2.common.cancel", "Hủy")}
      isLoading={send.isPending}
      onConfirm={() => {
        if (target) send.mutate(target.id);
      }}
      onCancel={onClose}
    />
  );
}
