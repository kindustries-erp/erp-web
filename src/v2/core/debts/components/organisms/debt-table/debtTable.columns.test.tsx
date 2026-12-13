import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { lookupV2ModuleKey } from "@/v2/shared/locales";
import "../../../debts.locale";
import {
  debtCaseRowFixture,
  debtGroupRowFixture,
} from "../../../test/debts.fixtures";
import { buildDebtCaseColumns } from "./debtCaseTable.columns";
import {
  buildDebtGroupColumns,
  debtGroupDisplayLabel,
} from "./debtGroupTable.columns";

const t = (key: string, fb?: string) => {
  const v = lookupV2ModuleKey("vi", key);
  return typeof v === "string" ? v : (fb ?? key);
};

// Khóa cột được API lọc/sắp (`debt-group-query.service.ts`, `debt-group-detail.service.ts`).
const GROUP_API_KEYS = [
  "groupLabel",
  "licensePlates",
  "customerNames",
  "partyNames",
  "accountKey",
  "branchExternalId",
  "caseCount",
  "totalAmount",
  "paidAmount",
  "balanceAmount",
  "customerBalance",
  "insurerBalance",
  "supplierBalance",
  "commissionBalance",
  "latestDate",
  "oldestDate",
  "maxAgingDays",
  "aging0_30",
  "aging31_60",
  "aging61_90",
  "agingOver90",
];
const CASE_API_KEYS = [
  "caseCode",
  "statusName",
  "licensePlate",
  "customerName",
  "partyNames",
  "oldestDate",
  "totalAmount",
  "paidAmount",
  "balanceAmount",
  "maxAgingDays",
];

describe("buildDebtGroupColumns", () => {
  const openGroup = vi.fn();

  it("caseCount không khai báo summary: API không tính tổng caseCount, footer và popover không dùng cột này", () => {
    const cols = buildDebtGroupColumns(t, {
      direction: "PAYABLE",
      groupBy: "party",
      openGroup,
    });
    const caseCount = cols.find((c) => c.key === "caseCount");
    expect(caseCount).toBeDefined();
    expect(caseCount?.summary).toBeUndefined();
  });

  it.each(["vehicle", "customer", "party"] as const)(
    "groupBy=%s: mọi cột có trong whitelist API, không lặp cột theo cách gộp",
    (groupBy) => {
      const cols = buildDebtGroupColumns(t, {
        direction: "RECEIVABLE",
        groupBy,
        openGroup,
      });
      const keys = cols.map((c) => c.key);
      keys.forEach((k) => expect(GROUP_API_KEYS).toContain(k));
      expect(new Set(keys).size).toBe(keys.length);
      expect(keys.includes("licensePlates")).toBe(groupBy !== "vehicle");
      expect(keys.includes("customerNames")).toBe(groupBy !== "customer");
      expect(keys.includes("partyNames")).toBe(groupBy !== "party");
    },
  );

  it("cột phần theo bên đúng chiều nợ", () => {
    const rec = buildDebtGroupColumns(t, {
      direction: "RECEIVABLE",
      groupBy: "vehicle",
      openGroup,
    }).map((c) => c.key);
    const pay = buildDebtGroupColumns(t, {
      direction: "PAYABLE",
      groupBy: "vehicle",
      openGroup,
    }).map((c) => c.key);
    expect(rec).toEqual(
      expect.arrayContaining(["customerBalance", "insurerBalance"]),
    );
    expect(rec).not.toContain("supplierBalance");
    expect(pay).toEqual(
      expect.arrayContaining(["supplierBalance", "commissionBalance"]),
    );
  });

  it("icon xem chi tiết mở nhóm, bấm chữ tên nhóm thì không mở", () => {
    const [first] = buildDebtGroupColumns(t, {
      direction: "RECEIVABLE",
      groupBy: "vehicle",
      openGroup,
    });
    render(<>{first.cell(debtGroupRowFixture, 0)}</>);
    fireEvent.click(screen.getByText("30A12345"));
    expect(openGroup).not.toHaveBeenCalled();
    fireEvent.click(screen.getByLabelText("Xem chi tiết"));
    expect(openGroup).toHaveBeenCalledWith(debtGroupRowFixture);
  });

  it("nhóm không gắn được hiện nhãn thay thế", () => {
    expect(
      debtGroupDisplayLabel(t, {
        groupBy: "vehicle",
        groupKey: "case:1",
        groupLabel: "",
      }),
    ).toBe("Không biển số");
    expect(
      debtGroupDisplayLabel(t, {
        groupBy: "customer",
        groupKey: "MAIN|case:1",
        groupLabel: "",
      }),
    ).toBe("Chưa gắn");
    expect(
      debtGroupDisplayLabel(t, {
        groupBy: "customer",
        groupKey: "MAIN|KH1",
        groupLabel: "Anh A",
      }),
    ).toBe("Anh A");
  });
});

describe("buildDebtCaseColumns", () => {
  it("mọi cột có trong whitelist API; không cột phần theo bên", () => {
    const keys = buildDebtCaseColumns(t, { direction: "PAYABLE" }).map(
      (c) => c.key,
    );
    keys.forEach((k) => expect(CASE_API_KEYS).toContain(k));
    expect(keys).not.toContain("supplierBalance");
  });

  it("có openCase thì số phiếu bấm chữ, icon xem chi tiết và sao chép được", () => {
    const openCase = vi.fn();
    const [first] = buildDebtCaseColumns(t, {
      direction: "RECEIVABLE",
      openCase,
    });
    render(<>{first.cell(debtCaseRowFixture, 0)}</>);
    fireEvent.click(screen.getByText("PSC-0001"));
    expect(openCase).toHaveBeenCalledWith(debtCaseRowFixture);
    fireEvent.click(screen.getByRole("button", { name: "Xem chi tiết" }));
    expect(openCase).toHaveBeenCalledTimes(2);
    expect(
      screen.getByRole("button", { name: "Sao chép" }),
    ).toBeInTheDocument();
  });
});
