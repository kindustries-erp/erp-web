import * as React from "react";
import {
  V2Combobox,
  V2SearchInput,
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  CashflowPartnerFlowFilter,
  CashflowPartnerFlowSort,
} from "../../../domain/types/cashflowPartnerFlow.types";
import type { CashflowPartnerFlowProps } from "./CashflowPartnerFlow.type";

const FILTERS: CashflowPartnerFlowFilter[] = ["ALL", "IN", "OUT", "UNLINKED"];
const SORTS: CashflowPartnerFlowSort[] = [
  "size",
  "cashIn",
  "cashOut",
  "net",
  "lastDate",
];

/** Ô tìm, lọc nhanh và sắp xếp phía trên bảng đối tượng. */
export const CashflowPartnerFlowFilters: React.FC<
  Pick<CashflowPartnerFlowProps, "query" | "onQueryChange">
> = ({ query, onQueryChange }) => {
  const { t } = useV2Translation();
  const p = (key: string) => t(`v2.cashflowVouchers.partnerFlow.${key}`);

  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      <V2SearchInput
        value={query.search}
        onChange={(search) => onQueryChange({ search })}
        placeholder={p("search")}
        inputClassName="max-sm:h-11 max-sm:text-base"
      />
      <V2TabBar
        variant={V2TabBarVariant.SUB}
        tabs={FILTERS.map((key) => ({ key, label: p(`filter.${key}`) }))}
        activeTabKey={query.flow}
        onTabChange={(key) =>
          onQueryChange({ flow: key as CashflowPartnerFlowFilter })
        }
        ariaLabel={p("filterLabel")}
        className="w-auto max-w-full pb-0 max-sm:[&_[role=tab]]:h-11 max-sm:[&_div:has(>[role=tab])]:h-auto"
      />
      <div className="w-full max-sm:[&_button]:h-11 sm:ml-auto sm:w-56">
        <V2Combobox
          aria-label={p("sortLabel")}
          options={SORTS.map((value) => ({ value, label: p(`sort.${value}`) }))}
          value={query.sort}
          onValueChange={(next) =>
            next && onQueryChange({ sort: next as CashflowPartnerFlowSort })
          }
          searchable={false}
        />
      </div>
    </div>
  );
};
