import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { DebtGroupBySelect } from "@/v2/core/debts";
import { GarageDebtsHeaderActions } from "../GarageDebtsListPage.parts";
import type { GarageDebtsListState } from "../GarageDebtsListPage.hook";
import { DebtsOverviewTab } from "./DebtsOverviewTab";

/** Khối Công nợ trong tab Tổng quan: số dư hiện tại (không theo kỳ), "Xem theo" và xuất Excel. */
export function DebtsOverviewSection({
  state,
}: {
  state: GarageDebtsListState;
}) {
  const { t } = state;
  return (
    <section className="flex flex-col gap-3 border-t border-border pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-2">
          <V2Text as="h2" weight="semibold">
            {t("v2.debtsGarage.overviewSection.title")}
          </V2Text>
          <V2Text variant="caption" className="text-muted-fg">
            {t("v2.debtsGarage.overviewSection.hint")}
          </V2Text>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DebtGroupBySelect
            value={state.sharedGroupBy}
            onChange={state.setGroupBy}
          />
          <GarageDebtsHeaderActions
            state={state}
            testId="debts-garage-overview-export"
          />
        </div>
      </div>
      <DebtsOverviewTab
        groupBy={state.sharedGroupBy}
        onOpenHorizon={state.setHorizon}
        onOpenExcess={state.setExcess}
        onOpenGroup={(direction, item) =>
          state.openGroup(direction, {
            groupKey: item.groupKey,
            groupBy: item.groupBy,
            label:
              item.partnerName ||
              item.licensePlates?.join(", ") ||
              item.partnerCode,
          })
        }
      />
    </section>
  );
}
