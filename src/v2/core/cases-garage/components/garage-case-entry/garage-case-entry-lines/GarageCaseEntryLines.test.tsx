import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { caseLine } from "../../garage-case-quote/mocks/garageQuote.fixture";
import {
  createGarageCaseLineDraft,
  type GarageCaseEntryLineDraft,
} from "../garageCaseEntryLines.helper";
import {
  LineItemSearchFieldProvider,
  type LineItemSearchFieldProps,
  type LineItemSearchPick,
} from "@/v2/shared/context/LineItemSearchFieldContext";
import { GarageCaseEntryLines } from "./GarageCaseEntryLines";

const lines = [
  caseLine({ id: "a", productName: "Kèn", quantity: 1, unitPrice: 650_000 }),
  caseLine({
    id: "b",
    lineNumber: 2,
    productCode: "DV-1",
    productName: "Công sửa",
    productTypeCode: "DV",
    quantity: 1,
    unitPrice: 1_200_000,
    taxRate: 0,
    overriddenFields: ["unitPrice"],
  }),
];

describe("GarageCaseEntryLines", () => {
  it("chế độ xem: dòng, loại, thành tiền và tổng, không có ô nhập", () => {
    render(<GarageCaseEntryLines lines={lines} />);
    const table = screen.getByRole("table");
    expect(within(table).getByText("Kèn")).toBeTruthy();
    expect(within(table).getByText("DV")).toBeTruthy();
    expect(within(table).getByText("1.850.000")).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByText("Thêm dòng")).toBeNull();
  });

  it("chế độ xem: nhóm Dịch vụ trước, Phụ tùng sau, số thứ tự liền mạch", () => {
    const mixed = [
      ...lines,
      caseLine({ id: "c", lineNumber: 3, productName: "Lọc nhớt" }),
      caseLine({
        id: "d",
        lineNumber: 4,
        productName: "Công tháo",
        productTypeCode: "DV",
      }),
    ];
    render(<GarageCaseEntryLines lines={mixed} />);
    const body = screen.getByRole("table").querySelector("tbody")!;
    const texts = Array.from(body.rows).map((row) => row.textContent ?? "");
    expect(texts).toHaveLength(6);
    expect(texts[0]).toBe("Dịch vụ (2)");
    expect(texts[1]).toMatch(/^1.*Công sửa/);
    expect(texts[2]).toMatch(/^2.*Công tháo/);
    expect(texts[3]).toBe("Phụ tùng (2)");
    expect(texts[4]).toMatch(/^3.*Kèn/);
    expect(texts[5]).toMatch(/^4.*Lọc nhớt/);
  });

  it("chế độ sửa: giữ thứ tự nhập, không chia nhóm", () => {
    render(
      <GarageCaseEntryLines
        lines={lines}
        drafts={lines.map((line) => createGarageCaseLineDraft(line))}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("Tên SP-DV 1")).toHaveValue("Kèn");
    expect(screen.queryByText("Dịch vụ (1)")).toBeNull();
  });

  it("dòng sửa đè có dấu và nút về KGara", () => {
    const onRevertLine = vi.fn();
    render(<GarageCaseEntryLines lines={lines} onRevertLine={onRevertLine} />);
    expect(screen.getByText("Đã sửa ở ERP")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Về giá trị KGara 1" }));
    expect(onRevertLine).toHaveBeenCalledWith("b");
  });

  it("chế độ sửa: đổi tên, đổi loại, xóa dòng, thêm dòng", () => {
    const drafts = lines.map((line) => createGarageCaseLineDraft(line));
    const onChange = vi.fn();
    const onAdd = vi.fn();
    render(
      <GarageCaseEntryLines
        lines={lines}
        drafts={drafts}
        onChange={onChange}
        onAdd={onAdd}
      />,
    );
    fireEvent.change(screen.getByLabelText("Tên SP-DV 1"), {
      target: { value: "Kèn đôi" },
    });
    expect(onChange).toHaveBeenLastCalledWith([
      { ...drafts[0], productName: "Kèn đôi" },
      drafts[1],
    ]);
    fireEvent.click(screen.getByLabelText("Loại 1"));
    expect(onChange).toHaveBeenLastCalledWith([
      { ...drafts[0], productTypeCode: "DV" },
      drafts[1],
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Xóa dòng 2" }));
    expect(onChange).toHaveBeenLastCalledWith([drafts[0]]);
    fireEvent.click(screen.getByText("Thêm dòng"));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it("Enter ở dòng cuối thêm dòng; Enter ở dòng khác thì không", () => {
    const drafts = lines.map((line) => createGarageCaseLineDraft(line));
    const onAdd = vi.fn();
    render(
      <GarageCaseEntryLines
        lines={lines}
        drafts={drafts}
        onChange={vi.fn()}
        onAdd={onAdd}
      />,
    );
    fireEvent.keyDown(screen.getByLabelText("Tên SP-DV 1"), { key: "Enter" });
    expect(onAdd).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByLabelText("Tên SP-DV 2"), { key: "Enter" });
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  const renderWithPick = (
    pick: LineItemSearchPick,
    drafts: GarageCaseEntryLineDraft[],
    onChange: (drafts: GarageCaseEntryLineDraft[]) => void,
  ) => {
    const Search = (props: LineItemSearchFieldProps) => (
      <button type="button" onClick={() => props.onPick(pick)}>
        {`pick-${props.field}-${props.ariaLabel}`}
      </button>
    );
    render(
      <LineItemSearchFieldProvider value={Search}>
        <GarageCaseEntryLines
          lines={lines}
          drafts={drafts}
          onChange={onChange}
        />
      </LineItemSearchFieldProvider>,
    );
  };

  it("chọn hàng từ ô tìm (mã hoặc tên): điền mã, tên, ĐVT, loại, giá bán và giá vốn theo danh mục", () => {
    const drafts = lines.map((line) => createGarageCaseLineDraft(line));
    const onChange = vi.fn();
    renderWithPick(
      {
        itemCode: "DV-THAY-NHOT",
        itemName: "Thay nhớt",
        unit: "Lần",
        itemType: "DV",
        unitPrice: 150000,
        unitCost: 90000,
      },
      drafts,
      onChange,
    );
    fireEvent.click(screen.getByText("pick-name-Tên SP-DV 1"));
    expect(onChange).toHaveBeenLastCalledWith([
      {
        ...drafts[0],
        productCode: "DV-THAY-NHOT",
        productName: "Thay nhớt",
        unitName: "Lần",
        productTypeCode: "DV",
        unitPrice: 150000,
        unitCost: 90000,
      },
      drafts[1],
    ]);
    expect(screen.getByText("pick-code-Mã SP 2")).toBeTruthy();
  });

  it("mã chưa có đơn giá trong danh mục thì giữ giá vốn và đơn giá bán đang nhập", () => {
    const drafts = lines.map((line) => createGarageCaseLineDraft(line));
    drafts[0] = { ...drafts[0], unitPrice: 99000, unitCost: 70000 };
    const onChange = vi.fn();
    renderWithPick(
      { itemCode: "PT-1", itemName: "Lọc dầu", itemType: "PT" },
      drafts,
      onChange,
    );
    fireEvent.click(screen.getByText("pick-code-Mã SP 1"));
    const [first] = onChange.mock.lastCall?.[0] as GarageCaseEntryLineDraft[];
    expect(first).toMatchObject({
      productCode: "PT-1",
      unitPrice: 99000,
      unitCost: 70000,
    });
  });

  it("báo dòng sai theo số thứ tự", () => {
    const drafts = lines.map((line) => createGarageCaseLineDraft(line));
    render(
      <GarageCaseEntryLines
        lines={lines}
        drafts={drafts}
        errors={["b"]}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByText(/\(2\)$/)).toBeTruthy();
  });

  it("cột theo chuẩn hóa đơn điện tử và chiết khấu dòng hiển thị cả % lẫn số tiền", () => {
    const taxedLines = [
      caseLine({
        id: "t1",
        productName: "Lọc dầu",
        quantity: 2,
        unitPrice: 500_000,
        lineDiscountAmount: 100_000,
        taxRate: 10,
      }),
    ];
    const drafts = taxedLines.map((line) => createGarageCaseLineDraft(line));
    const onChange = vi.fn();
    render(
      <GarageCaseEntryLines
        lines={taxedLines}
        drafts={drafts}
        onChange={onChange}
      />,
    );
    const headers = screen
      .getAllByRole("columnheader")
      .map((el) => el.textContent?.trim());
    expect(headers).toContain("CK (%)");
    expect(headers).toContain("Chiết khấu");
    expect(headers.indexOf("CK (%)")).toBeLessThan(
      headers.indexOf("Chiết khấu"),
    );
    expect(headers).toContain("Thành tiền trước thuế");
    expect(headers.indexOf("Thành tiền trước thuế")).toBeLessThan(
      headers.indexOf("Thuế suất"),
    );
    expect(headers.indexOf("Thuế suất")).toBeLessThan(
      headers.indexOf("Tiền thuế"),
    );
    expect(headers.indexOf("Tiền thuế")).toBeLessThan(
      headers.indexOf("Thành tiền sau thuế"),
    );
    const pctInput = screen.getByLabelText("CK (%) 1") as HTMLInputElement;
    const amtInput = screen.getByLabelText("Chiết khấu 1") as HTMLInputElement;
    expect(pctInput.value).toBe("10");
    expect(amtInput.value).toBe("100.000");
    fireEvent.change(pctInput, { target: { value: "20" } });
    expect(onChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ lineDiscountAmount: 200_000 }),
    ]);
    // Trước thuế 900.000, thuế 10% = 90.000, sau thuế = 990.000
    expect(screen.getAllByText("900.000").length).toBeGreaterThan(0);
    expect(screen.getAllByText("90.000").length).toBeGreaterThan(0);
    expect(screen.getAllByText("990.000").length).toBeGreaterThan(0);
  });

  it("bảng gọn: gộp chiết khấu %/đ một cột, không có giá vốn, GCN và các cột tiền thuế", () => {
    const drafts = lines.map((line) => createGarageCaseLineDraft(line));
    const onChange = vi.fn();
    render(
      <GarageCaseEntryLines
        compact
        lines={lines}
        drafts={drafts}
        onChange={onChange}
      />,
    );
    const headers = screen
      .getAllByRole("columnheader")
      .map((el) => el.textContent?.trim());
    expect(headers).toEqual([
      "#",
      "Loại",
      "Mã SP",
      "Tên SP-DV",
      "ĐVT",
      "SL",
      "Đơn giá",
      "Chiết khấu (% / đ)",
      "Thuế %",
      "Thành tiền",
      "",
    ]);
    fireEvent.change(screen.getByLabelText("CK (%) 1"), {
      target: { value: "10" },
    });
    expect(onChange).toHaveBeenLastCalledWith([
      { ...drafts[0], lineDiscountAmount: 65_000 },
      drafts[1],
    ]);
    expect(screen.getByLabelText("Chiết khấu 1")).toBeTruthy();
  });

  it("đổi dịch vụ GCN sang phụ tùng thì bỏ dấu GCN", () => {
    const draft = {
      ...createGarageCaseLineDraft(lines[1]),
      isOutsourced: true,
    };
    const onChange = vi.fn();
    render(
      <GarageCaseEntryLines
        lines={[lines[1]]}
        drafts={[draft]}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByLabelText("Loại 1"));
    expect(onChange).toHaveBeenLastCalledWith([
      { ...draft, productTypeCode: "PT", isOutsourced: false },
    ]);
  });
});
