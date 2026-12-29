import { describe, expect, it } from "vitest";
import { lookupV2ModuleKey } from "@/v2/shared/locales";
import "../../debts.locale";
import {
  DEFAULT_DEBT_GROUP_BY,
  debtGroupByOf,
  debtPartiesOf,
  debtPartyAmounts,
  isUnassignedDebtGroupKey,
  debtGroupLabel,
  debtPlaceholderPartyCode,
  parseDebtGroupBy,
} from "./debtGroupBy.rule";
import type { DebtAmounts } from "../types/debtGroup.types";

const amounts: DebtAmounts = {
  caseCount: 1,
  totalAmount: 100,
  paidAmount: 20,
  balanceAmount: 80,
  customerTotal: 50,
  customerPaid: 0,
  customerBalance: 50,
  insurerTotal: 30,
  insurerPaid: 0,
  insurerBalance: 30,
  supplierTotal: 0,
  supplierPaid: 0,
  supplierBalance: 0,
  commissionTotal: 7,
  commissionPaid: 0,
  commissionBalance: 7,
  latestDate: null,
  oldestDate: null,
  maxAgingDays: 0,
  aging0_30: 80,
  aging31_60: 0,
  aging61_90: 0,
  agingOver90: 0,
  invoiceRequired: null,
  invoicedAmount: null,
  invoiceMissing: null,
  invoiceStatus: null,
};

describe("debtGroupBy.rule", () => {
  it("mặc định theo xe; giá trị lạ về mặc định", () => {
    expect(DEFAULT_DEBT_GROUP_BY).toBe("vehicle");
    expect(parseDebtGroupBy("customer")).toBe("customer");
    expect(parseDebtGroupBy("plate")).toBe("vehicle");
    expect(parseDebtGroupBy(undefined)).toBe("vehicle");
  });

  it("nhận khóa nhóm chưa gắn (đứng riêng theo phiếu)", () => {
    expect(isUnassignedDebtGroupKey("case:abc")).toBe(true);
    expect(isUnassignedDebtGroupKey("MAIN|case:abc")).toBe(true);
    expect(isUnassignedDebtGroupKey("30A12345")).toBe(false);
    expect(isUnassignedDebtGroupKey("MAIN|KH001")).toBe(false);
  });

  it("bên công nợ theo chiều nợ", () => {
    expect(debtPartiesOf("RECEIVABLE")).toEqual(["CUSTOMER", "INSURER"]);
    expect(debtPartiesOf("PAYABLE")).toEqual(["SUPPLIER", "COMMISSION_BROKER"]);
  });

  it("phần còn nợ theo bên, có thể bỏ phần 0", () => {
    expect(debtPartyAmounts("RECEIVABLE", amounts)).toEqual([
      { party: "CUSTOMER", amount: 50 },
      { party: "INSURER", amount: 30 },
    ]);
    expect(debtPartyAmounts("PAYABLE", amounts, true)).toEqual([
      { party: "COMMISSION_BROKER", amount: 7 },
    ]);
  });
});

const tr = (lang: "vi" | "en") => (key: string, fb?: string) => {
  const v = lookupV2ModuleKey(lang, key);
  return typeof v === "string" ? v : (fb ?? key);
};

describe("mã giữ chỗ của đối tượng", () => {
  it("chỉ nhận mã giữ chỗ khi xem theo đối tượng", () => {
    expect(debtPlaceholderPartyCode("party", "SUPPLIER|VAT_TU_KHO")).toBe(
      "VAT_TU_KHO",
    );
    expect(
      debtPlaceholderPartyCode("party", "SUPPLIER|NCC_CHUA_XAC_DINH|name:A"),
    ).toBe("NCC_CHUA_XAC_DINH");
    expect(debtPlaceholderPartyCode("party", "SUPPLIER|KHA-000097")).toBeNull();
    expect(
      debtPlaceholderPartyCode("vehicle", "SUPPLIER|VAT_TU_KHO"),
    ).toBeNull();
  });

  it("nhãn dịch theo ngôn ngữ; NCC thật giữ tên API", () => {
    const row = {
      groupBy: "party" as const,
      groupKey: "SUPPLIER|VAT_TU_KHO",
      groupLabel: "Vật tư kho",
    };
    expect(debtGroupLabel(tr("vi"), row)).toBe("Vật tư kho");
    expect(debtGroupLabel(tr("en"), row)).toBe("Stock materials");
    expect(
      debtGroupLabel(tr("en"), {
        groupBy: "party",
        groupKey: "COMMISSION_BROKER|MG_CHUA_XAC_DINH",
        groupLabel: "Môi giới chưa xác định",
      }),
    ).toBe("Unidentified broker");
    expect(
      debtGroupLabel(tr("vi"), {
        groupBy: "party",
        groupKey: "SUPPLIER|KHA-000097",
        groupLabel: "Gia công ngoài",
      }),
    ).toBe("Gia công ngoài");
  });
});

describe("gộp theo tháng", () => {
  it("chỉ có ở phải thu; phải trả về mặc định theo xe", () => {
    expect(parseDebtGroupBy("month")).toBe("month");
    expect(debtGroupByOf("RECEIVABLE", "month")).toBe("month");
    expect(debtGroupByOf("PAYABLE", "month")).toBe("vehicle");
    expect(debtGroupByOf("PAYABLE", "party")).toBe("party");
  });

  it("nhãn hiện Tháng MM/YYYY", () => {
    const row = {
      groupBy: "month" as const,
      groupKey: "2026-08",
      groupLabel: "2026-08",
    };
    expect(debtGroupLabel((_k, fb) => fb ?? "", row)).toBe("Tháng 08/2026");
  });
});
