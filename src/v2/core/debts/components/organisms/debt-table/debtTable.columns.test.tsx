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
  "vehicleInfo",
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

  it("độ rộng cột Xe giảm 20px, Khách hàng và Đối tượng tăng 10px theo từng chế độ gộp", () => {
    const byVehicle = buildDebtGroupColumns(t, {
      direction: "RECEIVABLE",
      groupBy: "vehicle",
      openGroup,
    });
    expect(byVehicle.find((c) => c.key === "groupLabel")?.size).toBe(150);
    expect(byVehicle.find((c) => c.key === "vehicleInfo")?.size).toBe(150);
    expect(byVehicle.find((c) => c.key === "customerNames")?.size).toBe(210);
    expect(byVehicle.find((c) => c.key === "partyNames")?.size).toBe(210);

    const byCustomer = buildDebtGroupColumns(t, {
      direction: "PAYABLE",
      groupBy: "customer",
      openGroup,
    });
    expect(byCustomer.find((c) => c.key === "groupLabel")?.size).toBe(210);
    expect(byCustomer.find((c) => c.key === "licensePlates")?.size).toBe(130);
    expect(byCustomer.find((c) => c.key === "vehicleInfo")?.size).toBe(150);
    expect(byCustomer.find((c) => c.key === "partyNames")?.size).toBe(210);

    const byParty = buildDebtGroupColumns(t, {
      direction: "RECEIVABLE",
      groupBy: "party",
      openGroup,
    });
    expect(byParty.find((c) => c.key === "groupLabel")?.size).toBe(210);
    expect(byParty.find((c) => c.key === "licensePlates")?.size).toBe(130);
    expect(byParty.find((c) => c.key === "vehicleInfo")?.size).toBe(150);
    expect(byParty.find((c) => c.key === "customerNames")?.size).toBe(210);
  });

  it("cột Khách hàng hiển thị tên, mã khách hàng và badge tài khoản KGara khi khác MAIN", () => {
    const cols = buildDebtGroupColumns(t, {
      direction: "RECEIVABLE",
      groupBy: "vehicle",
      openGroup,
    });
    const customerCol = cols.find((c) => c.key === "customerNames");
    expect(customerCol).toBeDefined();
    render(
      <>{customerCol?.cell({ ...debtGroupRowFixture, accountKey: "OJ" }, 0)}</>,
    );
    expect(screen.getByText("Khách mẫu A")).toBeInTheDocument();
    expect(screen.getByText("KH001")).toBeInTheDocument();
    expect(screen.getByText("OJ")).toBeInTheDocument();
  });

  it("gộp theo khách hàng: cột groupLabel hiện tên + mã khách và giữ nút xem chi tiết", () => {
    openGroup.mockClear();
    const [first] = buildDebtGroupColumns(t, {
      direction: "RECEIVABLE",
      groupBy: "customer",
      openGroup,
    });
    const row = {
      ...debtGroupRowFixture,
      groupBy: "customer" as const,
      groupKey: "MAIN|KH001",
      groupLabel: "Khách mẫu A",
    };
    render(<>{first.cell(row, 0)}</>);
    expect(screen.getByText("Khách mẫu A")).toBeInTheDocument();
    expect(screen.getByText("KH001")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Xem chi tiết"));
    expect(openGroup).toHaveBeenCalledWith(row);
  });

  it("cột Xe hiển thị biển số + số khung; cột Hãng / Dòng xe hiển thị hãng + dòng xe", () => {
    const colsVehicle = buildDebtGroupColumns(t, {
      direction: "RECEIVABLE",
      groupBy: "vehicle",
      openGroup,
    });
    const v1 = render(<>{colsVehicle[0].cell(debtGroupRowFixture, 0)}</>);
    expect(v1.container).toHaveTextContent("30A12345");
    expect(v1.container).toHaveTextContent("RLNVF1234");
    v1.unmount();

    const infoCol = colsVehicle.find((c) => c.key === "vehicleInfo")!;
    const vInfo = render(<>{infoCol.cell(debtGroupRowFixture, 0)}</>);
    expect(vInfo.container).toHaveTextContent("VinFast");
    expect(vInfo.container).toHaveTextContent("VF8");
    vInfo.unmount();

    const byCustomer = buildDebtGroupColumns(t, {
      direction: "RECEIVABLE",
      groupBy: "customer",
      openGroup,
    });
    const platesCol = byCustomer.find((c) => c.key === "licensePlates")!;
    const v2 = render(<>{platesCol.cell(debtGroupRowFixture, 0)}</>);
    expect(v2.container).toHaveTextContent("30A12345");
    expect(v2.container).toHaveTextContent("RLNVF1234");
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
