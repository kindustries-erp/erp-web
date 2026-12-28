import { useState } from "react";
import { ColumnValueType, TableSortState } from "@/v2/shared/types/v2-table";
import { V2ColumnSortToggle } from "./V2ColumnHeaderFilter.sort-toggle";

export default {
  title: "V2/Molecules/V2ColumnSortToggle",
  component: V2ColumnSortToggle,
};

const Demo = ({ initial }: { initial: TableSortState }) => {
  const [sort, setSort] = useState(initial);
  return (
    <V2ColumnSortToggle
      label="Tổng tiền"
      valueType={ColumnValueType.NUMBER}
      sort={sort}
      onSortChange={setSort}
    />
  );
};

export const None = () => <Demo initial={TableSortState.NONE} />;
export const Ascending = () => <Demo initial={TableSortState.ASC} />;
export const Descending = () => <Demo initial={TableSortState.DESC} />;
