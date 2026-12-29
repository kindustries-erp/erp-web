import { useState } from "react";
import { ColumnValueType, TableSortState } from "@/v2/shared/types/v2-table";
import type { V2OperatorFilter } from "@/v2/shared/types/v2-table";
import { V2ColumnFilterCompactPanel } from "./V2ColumnHeaderFilter.compact";
import { READY } from "./V2ColumnHeaderFilter.fixture";

export default {
  title: "V2/Molecules/V2ColumnFilterCompactPanel",
  component: V2ColumnFilterCompactPanel,
};

const Demo = ({
  valueType,
  showSort,
}: {
  valueType: ColumnValueType;
  showSort?: boolean;
}) => {
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState(TableSortState.NONE);
  const [operator, setOperator] = useState<V2OperatorFilter | null>(null);
  return (
    <div className="w-[480px] p-4">
      <V2ColumnFilterCompactPanel
        columnKey="demo"
        label="Demo"
        valueType={valueType}
        showSort={showSort}
        sort={sort}
        onSortChange={setSort}
        selected={selected}
        onSelectedChange={setSelected}
        search={search}
        onSearchChange={setSearch}
        operator={operator ?? undefined}
        onOperatorChange={setOperator}
        onDateRangeChange={() => undefined}
        onClear={() => setSelected([])}
        optionsState={READY}
      />
    </div>
  );
};

export const Text = () => <Demo valueType={ColumnValueType.TEXT} />;
export const Status = () => <Demo valueType={ColumnValueType.STATUS} />;
export const NumberColumn = () => <Demo valueType={ColumnValueType.NUMBER} />;
export const DateColumn = () => <Demo valueType={ColumnValueType.DATE} />;
export const MobileWithSort = () => (
  <Demo valueType={ColumnValueType.TEXT} showSort />
);
