import React from "react";
import { useTranslation } from "react-i18next";
import { V2TabBar } from "@/v2/shared/components/molecules/v2-tab-bar";
import {
  V2TabBarVariant,
  type V2TabItemData,
} from "@/v2/shared/components/molecules/v2-tab-bar/V2TabBar.type";
import { V2SearchInput } from "@/v2/shared/components/molecules/v2-search-input";
import { cn } from "@/shared/utils";
import { DebtDetailTypeSwitch } from "../../garage-debt-detail-drawer/components/DebtDetailTypeSwitch";
import type { GarageDebtType } from "./GarageCasesTableTab.type";

export interface GarageCasesTableToolbarProps {
  filterTabs: V2TabItemData[];
  categoryFilter: string;
  onCategoryChange: (key: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  /** Chỉ truyền ở drawer công nợ; không có thì ẩn nút Phải thu / Phải trả. */
  debtType?: GarageDebtType;
  onDebtTypeChange?: (value: GarageDebtType) => void;
  fillHeight?: boolean;
}

/** Sub-tab lọc, ô tìm kiếm và nút chuyển Phải thu / Phải trả của bảng phiếu. */
export const GarageCasesTableToolbar: React.FC<
  GarageCasesTableToolbarProps
> = ({
  filterTabs,
  categoryFilter,
  onCategoryChange,
  search,
  onSearchChange,
  debtType,
  onDebtTypeChange,
  fillHeight = false,
}) => {
  const { t } = useTranslation(["garage", "common"]);

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-1",
        fillHeight && "shrink-0",
      )}
    >
      <div className="flex items-center overflow-x-auto scrollbar-none min-w-0">
        <V2TabBar
          variant={V2TabBarVariant.UNDERLINE}
          tabs={filterTabs}
          activeTabKey={categoryFilter}
          onTabChange={onCategoryChange}
        />
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <V2SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder={t("common.search", "Tìm số phiếu, xe...")}
          debounceMs={150}
          className={debtType ? "w-36 sm:w-48" : "w-48 sm:w-64"}
        />
        {debtType && onDebtTypeChange && (
          <DebtDetailTypeSwitch value={debtType} onChange={onDebtTypeChange} />
        )}
      </div>
    </div>
  );
};
