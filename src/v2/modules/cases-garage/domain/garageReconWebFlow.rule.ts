import type { SheetGridFlow } from "@/v2/core/reconciliation";
import type {
  GarageReconComputed,
  GarageReconRecord,
  GarageReconSheetKey,
  GarageReconWebColumn,
} from "./garageReconWeb.type";

export type GarageReconFlowColumn = GarageReconWebColumn & {
  flow?: SheetGridFlow;
};

interface FlowSheet {
  /** Cột cho biết hàng là thu hay chi. */
  by: string;
  /** Cột tiền tách làm hai cột thu, chi; cột tiền khác giữ một cột để so ngang. */
  split: string[];
}

/** Sheet có cả thu lẫn chi trong một bảng. */
const FLOW_SHEETS: Partial<Record<GarageReconSheetKey, FlowSheet>> = {
  work: { by: "category", split: ["amount", "paid", "left"] },
  cash: { by: "type", split: ["amount"] },
};
const SUFFIX: Record<SheetGridFlow, string> = { in: "In", out: "Out" };
const FLOWS: SheetGridFlow[] = ["in", "out"];

export const flowKey = (sheet: GarageReconSheetKey) => FLOW_SHEETS[sheet]?.by;

/** Hàng thu hay chi; hàng thêm chưa chọn hạng mục thì chưa biết. */
export function flowOf(
  sheet: GarageReconSheetKey,
  cells: GarageReconRecord["cells"],
): SheetGridFlow | undefined {
  const by = flowKey(sheet);
  const value = by ? String(cells[by] ?? "") : "";
  if (value.startsWith("Thu")) return "in";
  return value.startsWith("Chi") ? "out" : undefined;
}

/** Cột chứa cả thu lẫn chi thành hai cột cạnh nhau. */
export const splitFlowColumns = (
  sheet: GarageReconSheetKey,
  columns: GarageReconWebColumn[],
): GarageReconFlowColumn[] =>
  columns.flatMap((c) =>
    FLOW_SHEETS[sheet]?.split.includes(c.key)
      ? FLOWS.map((flow) => ({ ...c, key: c.key + SUFFIX[flow], flow }))
      : [c],
  );

/** Thêm ô của các cột đã tách; ô gốc giữ nguyên cho phần tính toán. */
export function splitFlowCells(
  computed: GarageReconComputed,
): GarageReconComputed {
  const out = { ...computed };
  for (const sheet of ["work", "cash"] as const) {
    out[sheet] = computed[sheet]?.map((r) => {
      const own = flowOf(sheet, r.cells);
      const cells = { ...r.cells };
      for (const key of FLOW_SHEETS[sheet]!.split) {
        for (const flow of FLOWS) {
          cells[key + SUFFIX[flow]] = flow === own ? r.cells[key] : null;
        }
      }
      return { ...r, cells };
    });
  }
  return out;
}
