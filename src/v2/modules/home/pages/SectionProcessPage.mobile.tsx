import * as React from "react";
import { History, ListChecks, Settings2 } from "lucide-react";
import { V2SearchInput } from "@/v2/shared/components";
import { V2OverviewSectionHeader } from "@/v2/shared/components/molecules/v2-overview-section-header";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { HomeIntentList } from "../components/home-intent-list";
import { HomeProcessStepper } from "../components/home-process-stepper";
import { ProcessCardGroup } from "../components/process-card-group";
import type { SectionProcessPageMobileProps } from "./SectionProcessPage.type";

/** Trang quy trình trên điện thoại: việc muốn làm, các bước, thiết lập và bản cũ xếp dọc. */
export const SectionProcessPageMobile: React.FC<
  SectionProcessPageMobileProps
> = ({ intents, intentId, steps, setup, legacy, actions, onViewGuide }) => {
  const { t } = useV2Translation();
  const [search, setSearch] = React.useState("");

  return (
    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto pb-6">
      <section
        className="space-y-3"
        aria-label={t("v2.home.process.intentsTitle", "Tôi muốn…")}
      >
        <V2OverviewSectionHeader
          title={t("v2.home.process.intentsTitle", "Tôi muốn…")}
          icon={<ListChecks className="h-3.5 w-3.5" />}
        />
        <V2SearchInput
          className="sm:w-full"
          value={search}
          onChange={setSearch}
          placeholder={t("v2.home.process.searchPlaceholder")}
          showTooltip={false}
          debounceMs={150}
        />
        <HomeIntentList
          intents={intents}
          query={search}
          initialIntentId={intentId}
          previewCount={6}
        />
      </section>
      <HomeProcessStepper
        steps={steps}
        actions={actions}
        onViewGuide={onViewGuide}
      />
      <ProcessCardGroup
        testId="process-setup"
        title={t("v2.home.process.setupTitle")}
        description={t("v2.home.process.setupDesc")}
        icon={<Settings2 className="h-3.5 w-3.5" />}
        cards={setup}
        actions={actions}
        onViewGuide={onViewGuide}
      />
      <ProcessCardGroup
        testId="process-legacy"
        title={t("v2.home.process.legacyTitle")}
        description={t("v2.home.process.legacyDesc")}
        icon={<History className="h-3.5 w-3.5" />}
        cards={legacy}
        actions={actions}
        onViewGuide={onViewGuide}
      />
    </div>
  );
};
