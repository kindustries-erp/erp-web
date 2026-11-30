import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../garageCases.locale";
import "../garageCaseSidePanel.locale";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { CATEGORIES } from "../../garage-cases-table/mocks/garageCaseColumns.fixture";
import { attributeDefs } from "../mocks/garageCaseSidePanel.fixture";
import { GarageCaseAttributes } from "./GarageCaseAttributes";
import { buildGarageCaseAttributeRows } from "./garageCaseAttribute.helper";

const t = (_key: string, fallback: string) => fallback;
const options = { categories: CATEGORIES, attributeDefs: attributeDefs() };

describe("buildGarageCaseAttributeRows", () => {
  it("xếp con sau cha, đổi giá trị ra nhãn, bỏ mục đã tắt không có giá trị", () => {
    const rows = buildGarageCaseAttributeRows(
      attributeDefs(),
      { area: "south", team: "t1", urgent: "false", due: "2026-11-05" },
      "vi",
      t,
    );
    expect(rows.map((row) => [row.id, row.value, row.depth])).toEqual([
      ["area", "Miền Nam", 0],
      ["team", "t1", 1],
      ["urgent", "Không", 0],
      ["due", "05/11/2026", 0],
    ]);
  });

  it("mục đã tắt còn giá trị cũ thì vẫn hiện; chưa có giá trị là —", () => {
    const rows = buildGarageCaseAttributeRows(
      attributeDefs(),
      { retired: "giá trị cũ" },
      "en",
      t,
    );
    expect(rows.find((row) => row.id === "retired")?.value).toBe("giá trị cũ");
    expect(rows.find((row) => row.id === "area")?.value).toBe("—");
  });
});

describe("GarageCaseAttributes", () => {
  it("hiện phân loại, cờ đang bật và thuộc tính; không có ô nhập hay nút sửa cờ", () => {
    const { container } = render(
      <GarageCaseAttributes
        record={caseDetail({
          excludeFromDebt: true,
          customAttributes: { area: "south" },
        })}
        options={options}
      />,
    );
    expect(container).toHaveTextContent("Sửa chữa chung");
    expect(container).toHaveTextContent(/công nợ|debt/i);
    expect(container).not.toHaveTextContent(
      /Không tính vào báo cáo|Excluded from reports/,
    );
    expect(container).toHaveTextContent("Miền Nam");
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("tải cấu hình lỗi thì báo lỗi, phân loại vẫn lấy từ phiếu", () => {
    const { container } = render(
      <GarageCaseAttributes
        record={caseDetail({ categoryId: null, classification: "SUA_CHUA" })}
        failed
      />,
    );
    expect(container).toHaveTextContent("SUA_CHUA");
    expect(container).toHaveTextContent(/Không tải được|Could not load/);
  });
});
