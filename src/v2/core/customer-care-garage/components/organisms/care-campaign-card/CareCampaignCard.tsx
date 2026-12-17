import { Send } from "lucide-react";
import {
  V2AlertBanner,
  V2Button,
  V2ConfirmModal,
  V2Loading,
  V2Panel,
  V2Text,
} from "@/v2/shared/components";
import { V2AlertBannerTone } from "@/v2/shared/components/molecules/v2-alert-banner";
import {
  isThanksCampaign,
  type CareCampaign,
} from "../../../domain/customerCare";
import { careKey } from "../care-tables/careColumns.shared";
import { CareSettingsForm } from "../care-settings-form/CareSettingsForm";
import { useCareCampaignCard } from "./CareCampaignCard.hook";
import { CareTestSendModal } from "../care-test-send-modal/CareTestSendModal";

/** Thẻ cài đặt một chiến dịch: form, lưu/hoàn tác, gửi thử, xác nhận khi tắt. */
export function CareCampaignCard({ campaign }: { campaign: CareCampaign }) {
  const p = useCareCampaignCard(campaign);
  const { t } = p;
  const s = (key: string, fallback: string) =>
    t(careKey(`settings.${key}`), fallback);
  const title = t(careKey(`campaigns.${campaign}`), campaign);

  if (p.loading || !p.form) return <V2Loading />;

  return (
    <div data-testid={`care-campaign-${campaign}`}>
      <V2Panel
        title={title}
        extra={
          p.canUpdate ? (
            <V2Button
              size="sm"
              variant="outline"
              data-testid="care-test-send-open"
              onClick={() => p.setTestOpen(true)}
            >
              <Send className="mr-1 h-4 w-4" />
              {s("testSend", "Gửi thử")}
            </V2Button>
          ) : undefined
        }
      >
        <div className="flex flex-col gap-4">
          {!isThanksCampaign(campaign) && (
            <V2Text as="p" className="text-sm text-muted-foreground">
              {s("receptionHint", "")}
            </V2Text>
          )}
          <CareSettingsForm
            t={t}
            campaign={campaign}
            form={p.form}
            disabled={!p.editable || p.saving}
            recipientOptions={p.recipientOptions}
            onChange={p.patch}
          />
          {p.error && p.dirty && (
            <V2AlertBanner
              tone={V2AlertBannerTone.WARNING}
              data-testid="care-settings-error"
            >
              {s(`errors.${p.error}`, p.error)}
            </V2AlertBanner>
          )}
          {p.editable && (
            <div className="flex justify-end gap-2">
              <V2Button
                variant="outline"
                disabled={!p.dirty || p.saving}
                onClick={p.reset}
              >
                {s("reset", "Hoàn tác")}
              </V2Button>
              <V2Button
                data-testid="care-settings-save"
                isLoading={p.saving}
                disabled={!p.dirty || Boolean(p.error)}
                onClick={p.save}
              >
                {s("save", "Lưu cài đặt")}
              </V2Button>
            </div>
          )}
        </div>
        <CareTestSendModal
          open={p.testOpen}
          campaign={campaign}
          onClose={() => p.setTestOpen(false)}
        />
        <V2ConfirmModal
          open={p.confirmDisable}
          title={s("disableTitle", "Tắt chiến dịch?")}
          message={s("disableMessage", "")}
          confirmLabel={s("disableConfirm", "Tắt chiến dịch")}
          cancelLabel={t("v2.common.cancel", "Hủy")}
          variant="danger"
          isLoading={p.saving}
          onConfirm={p.submit}
          onCancel={p.cancelDisable}
        />
      </V2Panel>
    </div>
  );
}
