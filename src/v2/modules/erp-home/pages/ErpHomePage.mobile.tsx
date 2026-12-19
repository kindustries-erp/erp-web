import * as React from "react";
import { V2EmptyState, V2SearchInput, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { normalizeSearchText } from "@/v2/shared/utils/v2SearchNormalize";
import { ErpHomeCardRow } from "../components/erp-home-card-row";
import { ErpHomeGuideDrawer } from "../components/erp-home-guide-drawer";
import { ERP_HOME_LANES } from "../data/erpHomeLayout.data";
import { useErpHomeCards } from "../hooks/useErpHomeCards";
import { useErpHomeGuide } from "../hooks/useErpHomeGuide";
import type { ErpHomePageProps } from "./ErpHomePage.type";

/** Bản điện thoại: cùng các thẻ của sơ đồ, xếp thành danh sách theo phân hệ. */
export const ErpHomePageMobile: React.FC<ErpHomePageProps> = (props) => {
  const { t } = useV2Translation();
  const { cards, actions } = useErpHomeCards(props);
  const guide = useErpHomeGuide(props, cards);
  const [search, setSearch] = React.useState("");
  const query = normalizeSearchText(search.trim());

  const groups = ERP_HOME_LANES.map((lane) => {
    const section = props.sections.find((sec) => sec.id === lane.id);
    const title = t(section?.labelKey ?? "", section?.fallback ?? lane.id);
    const laneCards = cards
      .filter((card) => card.laneId === lane.id)
      .map((card) => ({
        id: card.id,
        label: t(card.target.labelKey, card.target.fallback),
      }));
    const matchesTitle = normalizeSearchText(title).includes(query);
    return {
      id: lane.id,
      title,
      cards: matchesTitle
        ? laneCards
        : laneCards.filter((card) =>
            normalizeSearchText(card.label).includes(query),
          ),
    };
  }).filter((group) => group.cards.length > 0);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <V2SearchInput
        value={search}
        onChange={setSearch}
        placeholder={t("v2.erpHome.search", "Tìm trang")}
        showTooltip={false}
        inputClassName="h-11 text-base"
      />
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto">
        {groups.length === 0 && <V2EmptyState title={t("v2.erpHome.empty")} />}
        {groups.map((group) => (
          <section key={group.id} aria-label={group.title}>
            <V2Text as="h2" variant="caption" weight="bold" className="mb-1.5">
              {group.title}
            </V2Text>
            <div className="space-y-1.5">
              {group.cards.map((card) => (
                <ErpHomeCardRow
                  key={card.id}
                  label={card.label}
                  action={actions[card.id]}
                  onViewGuide={() => guide.openGuide(card.id)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
      <ErpHomeGuideDrawer
        open={guide.open}
        guide={guide.guide}
        action={guide.cardId ? actions[guide.cardId] : undefined}
        onClose={guide.closeGuide}
        isMinimized={guide.isMinimized}
        onMinimizeChange={guide.setMinimized}
        onSelectCard={guide.openGuide}
      />
    </div>
  );
};
