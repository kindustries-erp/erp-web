import { expect, it } from "vitest";
import {
  buildFormulaWorkbook,
  type ReconciliationSheetSpec,
} from "@/v2/core/reconciliation";
import { garageReconWebFixture as view } from "../testing/garageReconWeb.fixture";
import type { GarageReconWebView } from "./garageReconWeb.type";
import { computeGarageRecon } from "./garageReconWebCalc.rule";
import { splitFlowCells } from "./garageReconWebFlow.rule";
import { toGridColumns } from "./garageReconWebSheet.rule";
import { garageReconSheetSpecs } from "./garageReconWorkbook.rule";

const COPIES = 300;
const CODES = [
  "caseCode",
  "voucherCode",
  "statementCode",
  "invoiceCode",
  "code",
];

/** Nhân bộ mẫu lên nhiều phiếu, mỗi bản có mã riêng. */
const big: GarageReconWebView = {
  ...view,
  rowIds: Array.from({ length: COPIES }, (_, n) =>
    view.rowIds.map((id) => `${id}#${n}`),
  ).flat(),
  sheets: view.sheets.map((s) => ({
    ...s,
    rows: Array.from({ length: COPIES }, (_, n) =>
      s.rows.map((r) => {
        const next = { ...r };
        for (const key of CODES) if (next[key]) next[key] = `${next[key]}-${n}`;
        return next;
      }),
    ).flat(),
  })),
};

it("vài nghìn hàng: dựng và tự kiểm nhanh, không ô nào lệch", () => {
  const computed = splitFlowCells(computeGarageRecon(big, []));
  const specs = garageReconSheetSpecs(big, computed, (key) => key);
  const sources = big.sheets.map(({ key, label, columns }) => ({
    key,
    label,
    columns: toGridColumns(key, columns, (c) => c.header),
    rows: computed[key] ?? [],
    hiddenKeys: [],
    hiddenRowIds: new Set<string>(),
    spec: specs[key] as unknown as ReconciliationSheetSpec,
  }));
  const label = "x";
  const start = performance.now();
  const { mismatches } = buildFormulaWorkbook(sources, {
    total: label,
    totalIn: label,
    totalOut: label,
    flow: label,
    shown: label,
    mismatch: label,
  });
  const took = performance.now() - start;
  expect(mismatches).toBe(0);
  // Một mình mất khoảng 1 giây; để rộng vì máy CI chạy nhiều test cùng lúc.
  expect(took).toBeLessThan(5000);
});
