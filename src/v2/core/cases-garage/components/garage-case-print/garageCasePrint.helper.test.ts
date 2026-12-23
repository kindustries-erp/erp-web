import { describe, expect, it } from "vitest";
import {
  buildGarageExpectedProfitPrint,
  buildGarageRepairQuotePrint,
  formatPrintDomesticPhone,
  formatPrintNumberOrBlank,
  formatQuotePrintNumber,
  formatQuotePrintPercent,
} from "./garageCasePrint.helper";
import { printCase } from "./mocks/garageCasePrint.fixture";

describe("buildGarageRepairQuotePrint", () => {
  it("tách dịch vụ và phụ tùng, cộng từng nhóm", () => {
    const model = buildGarageRepairQuotePrint(printCase());
    expect(model.services.rows).toHaveLength(2);
    expect(model.services.amount).toBe(700_000);
    expect(model.parts.rows).toHaveLength(3);
    expect(model.parts.amount).toBe(5_182_000);
    expect(model.parts.rows[0].amount).toBe(2_112_000);
  });

  it("còn phải TT = tổng cộng trừ đã TT", () => {
    const { totals } = buildGarageRepairQuotePrint(printCase());
    expect(totals).toMatchObject({
      subtotal: 5_882_000,
      discount: 0,
      vat: 0,
      total: 5_882_000,
      paid: 0,
      remaining: 5_882_000,
    });
    const paid = buildGarageRepairQuotePrint(
      printCase({ paidAmount: 882_000 }),
    ).totals;
    expect(paid.remaining).toBe(5_000_000);
  });

  it("phiếu nhập tay (không quoteDetail) tự cộng từ dòng và để trống địa chỉ", () => {
    const model = buildGarageRepairQuotePrint(
      printCase({ quoteDetail: null, totalAmountWithTax: null, vatAmount: 10 }),
    );
    expect(model.totals.subtotal).toBe(5_882_000);
    expect(model.totals.total).toBe(5_882_010);
    expect(model.party.address).toBe("");
    expect(model.party.phone).toBe("+84 912 345 678");
  });

  it("lấy tên khách trên phiếu, SĐT 84 hiển thị +84", () => {
    const { party } = buildGarageRepairQuotePrint(printCase());
    expect(party.customerName).toBe("Công ty ABC");
    expect(party.phone).toBe("+84 912 345 678");
  });
});

describe("buildGarageExpectedProfitPrint", () => {
  it("giá vốn đơn vị = tổng giá vốn / số lượng; trống khi chưa có", () => {
    const { parts } = buildGarageExpectedProfitPrint(printCase());
    expect(parts.rows[0].unitCost).toBeCloseTo(190_000);
    expect(parts.rows[0].totalCost).toBe(1_254_000);
    expect(parts.rows[1].unitCost).toBeNull();
    expect(parts.rows[2].totalCost).toBeNull();
  });

  it("lãi tạm tính = sau chiết khấu - hoa hồng - tổng giá vốn; có thuế cộng VAT", () => {
    const { totals } = buildGarageExpectedProfitPrint(
      printCase({ vatAmount: 100_000 }),
    );
    expect(totals.costs).toEqual({
      partsInCase: 1_254_000,
      servicesInCase: 0,
      partsOutside: 100_000,
      outsource: 50_000,
    });
    expect(totals.totalCost).toBe(1_404_000);
    expect(totals.profit).toBe(5_882_000 - 35_000 - 1_404_000);
    expect(totals.profitWithTax).toBe(totals.profit + 100_000);
  });

  it("phiếu ERP: giá vốn dòng là tổng vốn; dòng GCN cộng vào chi phí gia công cùng ô đầu phiếu", () => {
    const [gcn, plain, part] = printCase().services!;
    const model = buildGarageExpectedProfitPrint(
      printCase({
        origin: "NATIVE",
        services: [
          {
            ...gcn,
            partsCost: 200_000,
            isOutsourced: true,
            outsourceCost: 200_000,
          },
          { ...plain, partsCost: 30_000 },
          { ...part, quantity: 2, partsCost: 500_000, totalCost: null },
        ],
      }),
    );
    expect(model.services.outsourceCost).toBe(200_000);
    expect(model.parts.rows[0]).toMatchObject({
      unitCost: 250_000,
      totalCost: 500_000,
    });
    expect(model.totals.costs).toEqual({
      partsInCase: 500_000,
      servicesInCase: 30_000,
      partsOutside: 100_000,
      outsource: 250_000,
    });
    expect(model.totals.totalCost).toBe(880_000);
  });

  it("phiếu KGara: cộng tiền gia công theo dòng và phần không khớp dòng nào", () => {
    const lines = printCase().services!;
    const { totals } = buildGarageExpectedProfitPrint(
      printCase({
        origin: "KGARA_SYNC",
        services: [
          { ...lines[0], isOutsourced: true, outsourceCost: 2_200_000 },
          ...lines.slice(1),
        ],
        unallocatedOutsourceCost: 150_000,
      }),
    );
    expect(totals.costs.outsource).toBe(2_400_000);
  });

  it("giá trị null tính là 0", () => {
    const { totals } = buildGarageExpectedProfitPrint(
      printCase({ quoteDetail: null, customerReceivableAmount: null }),
    );
    expect(totals.deductible).toBe(0);
    expect(totals.customerPay).toBe(0);
    expect(totals.afterPenalty).toBe(totals.afterDiscount);
  });
});

describe("formatPrintNumberOrBlank", () => {
  it("0 và null để trống", () => {
    expect(formatPrintNumberOrBlank(0)).toBe("");
    expect(formatPrintNumberOrBlank(null)).toBe("");
    expect(formatPrintNumberOrBlank(1500)).toBe("1.500");
  });
});

describe("định dạng số và SĐT của mẫu Báo giá sửa chữa", () => {
  it("số dùng phẩy ngăn nghìn, chấm thập phân; phần trăm có dấu %", () => {
    expect(formatQuotePrintNumber(1_000_000)).toBe("1,000,000");
    expect(formatQuotePrintNumber(1.3)).toBe("1.3");
    expect(formatQuotePrintNumber(0)).toBe("0");
    expect(formatQuotePrintNumber(null)).toBe("");
    expect(formatQuotePrintPercent(0)).toBe("0%");
    expect(formatQuotePrintPercent(8)).toBe("8%");
    expect(formatQuotePrintPercent(null)).toBe("");
  });

  it("SĐT di động in kiểu trong nước; máy bàn in nguyên văn", () => {
    expect(formatPrintDomesticPhone("84912345678")).toBe("0912 345 678");
    expect(formatPrintDomesticPhone("+84 912 345 678")).toBe("0912 345 678");
    expect(formatPrintDomesticPhone("0912345678")).toBe("0912 345 678");
    expect(formatPrintDomesticPhone("028 3848 9647")).toBe("028 3848 9647");
    expect(formatPrintDomesticPhone(null)).toBe("");
    expect(buildGarageRepairQuotePrint(printCase()).party.domesticPhone).toBe(
      "0912 345 678",
    );
  });
});
