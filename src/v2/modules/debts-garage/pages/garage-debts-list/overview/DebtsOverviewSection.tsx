import { HandCoins } from "lucide-react";
import { V2OverviewSectionHeader } from "@/v2/shared/components/molecules/v2-overview-section-header";
import { DebtGroupBySelect, debtMonthText } from "@/v2/core/debts";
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
    <section className="flex flex-col gap-4">
      <V2OverviewSectionHeader
        title={t("v2.debtsGarage.overviewSection.title")}
        description={t("v2.debtsGarage.overviewSection.hint")}
        icon={<HandCoins className="h-3.5 w-3.5" />}
        rightSlot={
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
        }
      />
      <DebtsOverviewTab
        groupBy={state.sharedGroupBy}
        onOpenHorizon={state.setHorizon}
        onOpenExcess={state.setExcess}
        onOpenMonth={(month) =>
          state.openGroup("RECEIVABLE", {
            groupKey: month,
            groupBy: "month",
            label: `${t("v2.debts.groupBy.month")} ${debtMonthText(month)}`,
          })
        }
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
