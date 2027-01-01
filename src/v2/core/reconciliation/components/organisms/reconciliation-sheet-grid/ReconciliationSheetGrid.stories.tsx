import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  EMPTY_SHEET_VIEW,
  applySheetView,
  sumSheetRows,
} from "../../../domain/rules/sheetGrid.rule";
import type {
  SheetGridColumn,
  SheetGridRow,
} from "../../../domain/types/sheetGrid.types";
import { ReconciliationSheetGrid } from "./ReconciliationSheetGrid";

const columns: SheetGridColumn[] = [
  { key: "code", header: "Mã phiếu", width: 120, format: "text", pinned: true },
  { key: "party", header: "Đối tượng", width: 180, format: "text" },
  { key: "need", header: "Phải thu", width: 130, format: "money", sum: true },
  { key: "date", header: "Ngày", width: 130, format: "date" },
  { key: "amount", header: "Số tiền", width: 130, format: "money", sum: true },
];
const initial: SheetGridRow[] = Array.from({ length: 200 }, (_, i) => ({
  id: `r${i}`,
  cells: {
    code: `PDV-${i + 1}`,
    party: `Khách ${i + 1}`,
    need: (i + 1) * 100_000,
    date: null,
    amount: null,
  },
}));

const Demo: React.FC<{ readOnly?: boolean }> = ({ readOnly }) => {
  const [rows, setRows] = React.useState(initial);
  const [view, setView] = React.useState(EMPTY_SHEET_VIEW);
  const shown = applySheetView(rows, columns, view);
  return (
    <div className="flex h-[480px] flex-col">
      <ReconciliationSheetGrid
        ariaLabel="Đối soát"
        columns={columns}
        rows={shown}
        totals={[{ label: "Tổng", cells: sumSheetRows(shown, columns) }]}
        view={view}
        onViewChange={setView}
        describeCell={(_, key) => ({
          editable: !readOnly && (key === "date" || key === "amount"),
        })}
        getEditor={(_, key) => ({ type: key === "date" ? "date" : "money" })}
        onEdit={(edits) =>
          setRows((list) =>
            list.map((row) => ({
              ...row,
              cells: edits
                .filter((e) => e.rowId === row.id)
                .reduce((c, e) => ({ ...c, [e.key]: e.value }), row.cells),
            })),
          )
        }
        emptyLabel="Không có hàng nào"
      />
    </div>
  );
};

const meta: Meta<typeof Demo> = {
  title: "V2/Core/Reconciliation/ReconciliationSheetGrid",
  component: Demo,
};
export default meta;
type Story = StoryObj<typeof Demo>;

export const Editable: Story = {};
export const ReadOnly: Story = { args: { readOnly: true } };
