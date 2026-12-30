import { V2PageHeaderVariant } from "@/v2/shared/components/molecules/v2-page-header";
import type { V2TabBarVariant } from "@/v2/shared/components/molecules/v2-tab-bar";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import type { V2SummaryMetric } from "@/v2/shared/types/v2-table";
import {
  V2_MODULE_PAGE_TAB_TO_BAR_VARIANT,
  V2ModulePageTabVariant,
  V2ModulePageVariant,
} from "./V2ModulePage.type";

export interface V2ModulePageAppearance {
  headerVariant: V2PageHeaderVariant;
  barTabVariant: V2TabBarVariant;
  containerClass: string;
}

const PRESET_CONFIG: Record<
  V2ModulePageVariant,
  {
    headerVariant: V2PageHeaderVariant;
    tabVariant: V2ModulePageTabVariant;
    containerClass: string;
  }
> = {
  [V2ModulePageVariant.DEFAULT]: {
    headerVariant: V2PageHeaderVariant.FLAT,
    tabVariant: V2ModulePageTabVariant.PAGE,
    containerClass: "px-2 sm:px-5 pt-2 sm:pt-3 pb-2 sm:pb-3 gap-2 sm:gap-3",
  },
  [V2ModulePageVariant.CARD]: {
    headerVariant: V2PageHeaderVariant.CARD,
    tabVariant: V2ModulePageTabVariant.HEADER,
    containerClass: "px-2 sm:px-6 pt-2 sm:pt-5 pb-3 gap-3 sm:gap-5",
  },
};

/** Hợp nhất preset variant và prop ghi đè lẻ cho V2ModulePage. */
export function resolveV2ModulePageAppearance(params: {
  variant?: V2ModulePageVariant;
  headerVariant?: V2PageHeaderVariant;
  tabVariant?: V2ModulePageTabVariant;
}): V2ModulePageAppearance {
  const preset = PRESET_CONFIG[params.variant ?? V2ModulePageVariant.DEFAULT];
  const resolvedHeader = params.headerVariant ?? preset.headerVariant;
  const resolvedTab = params.tabVariant ?? preset.tabVariant;
  const containerClass =
    resolvedHeader === V2PageHeaderVariant.CARD
      ? PRESET_CONFIG[V2ModulePageVariant.CARD].containerClass
      : preset.containerClass;

  return {
    headerVariant: resolvedHeader,
    barTabVariant: V2_MODULE_PAGE_TAB_TO_BAR_VARIANT[resolvedTab],
    containerClass,
  };
}

const summaryKeyOf = <T>(column: V2Column<T>) =>
  column.summary?.apiKey ?? column.key;

/** Cột số cần tổng từ API: mọi cột có `summary` trừ nhãn "Tổng cộng". */
export const getV2SummaryKeys = <T>(columns: V2Column<T>[]): string[] =>
  columns
    .filter((column) => column.summary && column.summary.variant !== "label")
    .flatMap((column) => [
      summaryKeyOf(column),
      ...(column.summary?.secondary ? [column.summary.secondary.apiKey] : []),
    ]);

/** Gắn số tổng của API (chế độ `server`) vào cột; `null` là API không tính được. */
export function applyV2ColumnSummaries<T>(
  columns: V2Column<T>[],
  summaries: Record<string, V2SummaryMetric | null> | undefined,
): V2Column<T>[] {
  if (!summaries) return columns;
  return columns.map((column) => {
    const metric = summaries[summaryKeyOf(column)];
    if (!column.summary || metric === undefined) return column;
    const { secondary } = column.summary;
    const second = secondary && summaries[secondary.apiKey];
    return {
      ...column,
      summary: {
        ...column.summary,
        // Không tính được: tổng và lũy kế hiện "—", subtotal trang để bảng tự cộng
        total: metric?.total ?? null,
        pageSubtotal: metric?.pageSubtotal,
        cumulative: metric ? metric.cumulative : null,
        secondary: secondary && {
          ...secondary,
          total: second?.total ?? null,
          pageSubtotal: second?.pageSubtotal,
        },
      },
    };
  });
}
