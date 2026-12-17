import { DrawerSection, V2Switch } from "@/v2/shared/components";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { PostingSummary } from "../../molecules/posting-summary";
import type { CashPostingSectionProps } from "./CashPostingSection.type";

const openGeneralJournal = () => {
  window.history.pushState(null, "", "/journal-entries-finance");
  window.dispatchEvent(new PopStateEvent("popstate"));
};

/** Tab Hạch toán: bút toán sổ cũ chỉ để xem và gỡ; bút toán mới nằm ở Nhật ký chung (v2) */
export function CashPostingSection(props: CashPostingSectionProps) {
  const { t, posting, editMode } = props;
  const accountLabel = (id: string) =>
    props.accounts.find((a) => a.value === id)?.label ?? id;

  return (
    <DrawerSection title={t("v2.bankStatements.cashDetail.posting.title")}>
      <div className="space-y-3">
        <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
          {t("v2.bankStatements.cashDetail.posting.legacyNotice")}
        </V2AlertBanner>
        <V2Button
          variant="link"
          size="sm"
          className="h-auto px-0"
          onClick={openGeneralJournal}
        >
          {t("v2.bankStatements.cashDetail.posting.openJournal")}
        </V2Button>
        {editMode && posting.isPosted && (
          <V2Switch
            checked={posting.keepEntry}
            onCheckedChange={props.onKeepEntryChange}
            label={t("v2.bankStatements.cashDetail.posting.keepEntry")}
          />
        )}
        <PostingSummary
          summary={posting.summary}
          isPosted={posting.isPosted}
          journalNo={posting.journalNo}
          accountLabel={accountLabel}
          t={t}
        />
      </div>
    </DrawerSection>
  );
}
