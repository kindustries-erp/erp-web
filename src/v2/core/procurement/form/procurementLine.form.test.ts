import { describe, expect, it } from "vitest";

import {
  defaultLineTypeOfItemCode,
  toProcurementLineType,
} from "./procurementLine.form";

describe("defaultLineTypeOfItemCode", () => {
  it("phụ tùng nhập kho, vật tư và CCDC dùng ngay, DV là dịch vụ", () => {
    expect(defaultLineTypeOfItemCode("PT-000123")).toBe("GOODS");
    expect(defaultLineTypeOfItemCode("vt-000001")).toBe("EXPENSE");
    expect(defaultLineTypeOfItemCode("CCDC-000004")).toBe("EXPENSE");
    expect(defaultLineTypeOfItemCode("HC-000002")).toBe("EXPENSE");
    expect(defaultLineTypeOfItemCode("DV-000009")).toBe("SERVICE");
    expect(defaultLineTypeOfItemCode("")).toBe("GOODS");
  });
});

describe("toProcurementLineType", () => {
  it("giá trị lạ thì về GOODS", () => {
    expect(toProcurementLineType("EXPENSE")).toBe("EXPENSE");
    expect(toProcurementLineType("x")).toBe("GOODS");
  });
});
