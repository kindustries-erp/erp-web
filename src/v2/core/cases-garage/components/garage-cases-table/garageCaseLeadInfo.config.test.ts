import { describe, expect, it } from "vitest";
import { buildGarageCaseColumns } from "./GarageCasesTable.columns";
import { buildGarageCaseLeadInfo } from "./garageCaseLeadInfo.config";
import { caseItem, columnContext } from "./mocks/garageCaseColumns.fixture";

const config = buildGarageCaseLeadInfo(columnContext());
const valueOf = (key: string, item = caseItem()) =>
  config.items.find((i) => i.key === key)!.value(item);

describe("buildGarageCaseLeadInfo", () => {
  it("tối đa 3, mặc định Số chứng từ, Biển số, Khách hàng", () => {
    expect(config.max).toBe(3);
    expect(config.defaultKeys).toEqual([
      "caseCode",
      "licensePlate",
      "customer",
    ]);
  });

  it("mỗi mục trùng khóa và nhãn với một cột của bảng", () => {
    const labels = new Map(
      buildGarageCaseColumns(columnContext()).map((c) => [c.key, c.label]),
    );
    expect(config.items).toHaveLength(9);
    for (const { key, label } of config.items)
      expect(labels.get(key)).toBe(label);
  });

  it("đọc giá trị như cột gốc", () => {
    expect(valueOf("vehicleModelName")).toBe("VIOS");
    expect(valueOf("caseDate")).toBe("01/11/2026");
    expect(valueOf("completedAt")).toBeUndefined();
    expect(valueOf("classification")).toBe("Sửa chữa chung");
  });
});
