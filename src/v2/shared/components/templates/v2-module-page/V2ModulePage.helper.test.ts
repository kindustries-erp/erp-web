import { describe, expect, it } from "vitest";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import {
  applyV2ColumnSummaries,
  getV2SummaryKeys,
} from "./V2ModulePage.helper";

const column: V2Column<object> = {
  key: "receivable",
  label: "Phải thu",
  cell: () => null,
  summary: { variant: "amount", secondary: { apiKey: "due", label: "Còn" } },
};
const metric = (total: number) => ({
  total,
  pageSubtotal: total / 10,
  cumulative: total,
});

describe("số thứ hai của dòng tổng", () => {
  it("gửi thêm khóa của số thứ hai", () => {
    expect(getV2SummaryKeys([column])).toEqual(["receivable", "due"]);
  });

  it("gắn số API trả về; thiếu thì null", () => {
    const secondaryOf = (
      summaries: Record<string, ReturnType<typeof metric>>,
    ) => applyV2ColumnSummaries([column], summaries)[0].summary?.secondary;
    expect(
      secondaryOf({ receivable: metric(100), due: metric(40) }),
    ).toMatchObject({ label: "Còn", total: 40, pageSubtotal: 4 });
    expect(secondaryOf({ receivable: metric(100) })).toMatchObject({
      total: null,
    });
  });
});
