import { describe, expect, it } from "vitest";
import { debtGroupRow } from "../../test/debtsGarage.fixtures";
import {
  voucherDrawerStateFromCase,
  voucherDrawerStateFromGroup,
} from "./debtGroupVoucherDrawer.helper";

const caseRow = (over: object = {}) => ({
  ...debtGroupRow(),
  caseId: "c1",
  caseCode: "PSC-0001",
  statusName: "",
  licensePlate: "30A12345",
  customerName: "Khách mẫu A",
  ...over,
});

describe("voucherDrawerStateFromCase", () => {
  it("thu: điền sẵn phiếu DV và phần khách còn nợ", () => {
    expect(
      voucherDrawerStateFromCase(
        "RECEIPT",
        caseRow({ customerBalance: 7_000_000 }),
      ),
    ).toEqual({
      mode: "create",
      voucherType: "RECEIPT",
      preset: {
        licensePlate: "30A12345",
        case: {
          id: "c1",
          caseCode: "PSC-0001",
          licensePlate: "30A12345",
          customerName: "Khách mẫu A",
          receivableBalance: expect.any(Number),
          revenue: expect.any(Number),
          customerReceivable: expect.any(Number),
          insurerReceivable: expect.any(Number),
        },
        amount: 7_000_000,
      },
    });
  });

  it("thu: khách không còn nợ thì điền cả phiếu (phần bảo hiểm)", () => {
    expect(
      voucherDrawerStateFromCase(
        "RECEIPT",
        caseRow({ customerBalance: 0, balanceAmount: 3_000_000 }),
      )?.preset?.amount,
    ).toBe(3_000_000);
  });

  it("chi: số tiền là còn phải trả của phiếu, không dùng phần khách", () => {
    const state = voucherDrawerStateFromCase(
      "PAYMENT",
      caseRow({ customerBalance: 7_000_000, balanceAmount: 2_000_000 }),
    );
    expect(state?.voucherType).toBe("PAYMENT");
    expect(state?.preset?.amount).toBe(2_000_000);
  });

  it("không gắn vụ việc hoặc đã hết nợ thì không mở", () => {
    expect(
      voucherDrawerStateFromCase("RECEIPT", caseRow({ caseId: null })),
    ).toBeNull();
    expect(
      voucherDrawerStateFromCase("RECEIPT", caseRow({ balanceAmount: 0 })),
    ).toBeNull();
    expect(
      voucherDrawerStateFromCase("PAYMENT", caseRow({ balanceAmount: -100 })),
    ).toBeNull();
  });
});

describe("voucherDrawerStateFromGroup", () => {
  it("gộp theo xe: điền biển số, chưa chọn phiếu DV", () => {
    expect(
      voucherDrawerStateFromGroup("PAYMENT", {
        ...debtGroupRow(),
        groupBy: "vehicle",
        licensePlates: ["30A12345"],
      }),
    ).toEqual({
      mode: "create",
      voucherType: "PAYMENT",
      preset: { licensePlate: "30A12345" },
    });
  });

  it("gộp theo khách hàng: không điền biển số", () => {
    expect(
      voucherDrawerStateFromGroup("RECEIPT", {
        ...debtGroupRow(),
        groupBy: "customer",
        licensePlates: ["30A12345", "51B00001"],
      }).preset,
    ).toBeUndefined();
  });
});

describe("voucherDrawerStateFromCase số dư", () => {
  it("phiếu chi không gán số dư phải thu cho phiếu DV chọn sẵn", () => {
    const state = voucherDrawerStateFromCase(
      "PAYMENT",
      caseRow({ balanceAmount: 2_000_000 }),
    );
    expect(state?.preset?.case?.receivableBalance).toBeNull();
  });

  it("phiếu thu giữ số dư phải thu của phiếu DV", () => {
    const state = voucherDrawerStateFromCase(
      "RECEIPT",
      caseRow({ balanceAmount: 2_000_000 }),
    );
    expect(state?.preset?.case?.receivableBalance).toBe(2_000_000);
  });
});
