import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import { garageCasesLocale } from "../../garageCases.locale";
import { GarageCaseColumnKey as Key } from "./GarageCaseColumns.type";
import { buildGarageCaseColumns } from "./GarageCasesTable.columns";
import { garageCasePeriodDate } from "./GarageCasesTable.info-columns";
import { caseItem, columnContext } from "./mocks/garageCaseColumns.fixture";

const all = (ctx = columnContext()) => buildGarageCaseColumns(ctx);
const column = (key: Key) => all().find((c) => c.key === key)!;

describe("cột của danh sách phiếu dịch vụ", () => {
  it("đủ cột theo thứ tự, mỗi khóa là khóa lọc phía API, bỏ dataAsOf", () => {
    expect(all().map((c) => c.key)).toEqual(Object.values(Key));
  });

  it("mọi cột có bộ lọc; 5 cột ngày lọc khoảng ngày", () => {
    expect(all().every((c) => c.filter)).toBe(true);
    expect(
      all()
        .filter((c) => c.filter?.valueType === ColumnValueType.DATE)
        .map((c) => c.key),
    ).toEqual([
      Key.CASE_DATE,
      Key.COMPLETED_AT,
      Key.PERIOD_DATE,
      Key.CREATED_AT,
      Key.UPDATED_AT,
    ]);
  });

  it("ngày tiếp nhận lấy ngày lập khi thiếu; ngày kết thúc không thay thế", () => {
    render(<>{column(Key.CASE_DATE).cell(caseItem(), 0)}</>);
    expect(screen.getByText(/01\/11\/2026/)).toBeInTheDocument();
    const { container } = render(
      <>{column(Key.COMPLETED_AT).cell(caseItem(), 0)}</>,
    );
    expect(container).toHaveTextContent("—");
  });

  it("Kỳ ẩn sẵn; phiếu Kết thúc theo ngày kết thúc, mở lại thì về ngày tiếp nhận", () => {
    expect(column(Key.PERIOD_DATE).defaultHidden).toBe(true);
    const dates = {
      receivedAt: "2026-11-23T02:00:00Z",
      issuedAt: "2026-11-20T02:00:00Z",
      completedAt: "2026-12-05T02:00:00Z",
    };
    const period = (
      over: Partial<Parameters<typeof garageCasePeriodDate>[0]>,
    ) => garageCasePeriodDate({ status: "COMPLETED", ...dates, ...over });
    expect(period({})).toBe(dates.completedAt);
    expect(period({ status: "IN_PROGRESS" })).toBe(dates.receivedAt);
    expect(period({ completedAt: null })).toBe(dates.receivedAt);
    expect(period({ completedAt: null, receivedAt: null })).toBe(
      dates.issuedAt,
    );
  });

  it("lọc khách trống; ô lọc phân loại hiện tên thay cho mã", () => {
    expect(column(Key.CUSTOMER).filter?.showBlankOption).toBe(true);
    const format = column(Key.CLASSIFICATION).filter!.formatOptionLabel!;
    expect(format("SUA_CHUA_CHUNG")).toBe("Sửa chữa chung");
    expect(format("MA_LA")).toBe("MA_LA");
  });

  it("quy tắc loại trừ dùng giá trị bộ lọc đặc thù của API", () => {
    expect(
      column(Key.EXCLUSION_RULES).filter?.filterOptions?.map((o) => o.value),
    ).toEqual(["EXCLUDE_REPORTS", "EXCLUDE_DEBT", "NORMAL"]);
  });

  it("cột xe đọc field V2, thiếu tên thì hiện mã; năm không định dạng số", () => {
    const item = caseItem();
    const cases: [Key, string][] = [
      [Key.CHASSIS_NUMBER, "VIN001"],
      [Key.VEHICLE_BRAND, "Toyota"],
      [Key.VEHICLE_MODEL, "VIOS"],
      [Key.MANUFACTURE_YEAR, "2020"],
      [Key.PAYER, "Bảo hiểm A"],
    ];
    for (const [key, text] of cases) {
      const view = render(<>{column(key).cell(item, 0)}</>);
      expect(view.container).toHaveTextContent(text);
      view.unmount();
    }
    expect(
      column(Key.MANUFACTURE_YEAR).filter!.formatOptionLabel!("2020"),
    ).toBe("2020");
  });

  it("bấm số chứng từ mở chi tiết đúng dòng", () => {
    const onOpenDetail = vi.fn();
    const item = caseItem();
    const code = all(columnContext({ onOpenDetail })).find(
      (c) => c.key === Key.CASE_CODE,
    )!;
    render(<>{code.cell(item, 0)}</>);
    screen.getByRole("button", { name: "PDV2611-0001" }).click();
    expect(onOpenDetail).toHaveBeenCalledWith(item);
  });

  it("mọi khóa chữ của cột có đủ vi và en", () => {
    const keys = new Set<string>();
    all(
      columnContext({
        t: (key, fallback) => (keys.add(key), fallback),
      }),
    );
    for (const lang of ["vi", "en"] as const) {
      for (const key of keys) {
        const value = key
          .replace("v2.garageCases.", "")
          .split(".")
          .reduce<unknown>(
            (node, part) => (node as Record<string, unknown>)?.[part],
            garageCasesLocale[lang],
          );
        expect(value, `${lang}:${key}`).toEqual(expect.any(String));
      }
    }
  });

  it("biển số không kèm số khung; hãng xe, dòng xe là hai cột riêng; tên in trên phiếu là cột riêng", () => {
    const item = caseItem({ voucherCustomerName: "Anh B" });
    const plate = render(<>{column(Key.LICENSE_PLATE).cell(item, 0)}</>);
    expect(plate.container).toHaveTextContent(item.licensePlate!);
    expect(plate.container).not.toHaveTextContent("VIN001");
    plate.unmount();

    const brand = render(<>{column(Key.VEHICLE_BRAND).cell(item, 0)}</>);
    expect(brand.container).toHaveTextContent("Toyota");
    expect(brand.container).not.toHaveTextContent("VIOS");
    brand.unmount();

    const model = render(<>{column(Key.VEHICLE_MODEL).cell(item, 0)}</>);
    expect(model.container).toHaveTextContent("VIOS");
    model.unmount();

    const voucher = render(<>{column(Key.VOUCHER_CUSTOMER).cell(item, 0)}</>);
    expect(voucher.container).toHaveTextContent("Anh B");
  });
});
