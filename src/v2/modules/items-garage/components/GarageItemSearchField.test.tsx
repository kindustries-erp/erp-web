import * as React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LineItemSearchFieldKind } from "@/v2/shared/context/LineItemSearchFieldContext";
import { listGarageItemOptions } from "../api/garageItemOptions";
import { GarageItemSearchField } from "./GarageItemSearchField";

vi.mock("../api/garageItemOptions", () => ({
  listGarageItemOptions: vi.fn().mockResolvedValue([
    {
      itemCode: "DV-THAY-NHOT",
      itemName: "Thay nhớt",
      unit: "Lần",
      itemType: "DV",
      unitPrice: 150000,
    },
  ]),
}));

/** Chờ quá thời gian debounce để chắc không có lần gọi trễ. */
const waitDebounce = () =>
  act(() => new Promise((resolve) => setTimeout(resolve, 400)));

function Harness({
  field,
  onPick,
  initialValue = "",
}: {
  field: LineItemSearchFieldKind;
  onPick: (pick: { itemCode: string; itemName: string }) => void;
  initialValue?: string;
}) {
  const [value, setValue] = React.useState(initialValue);
  return (
    <QueryClientProvider client={new QueryClient()}>
      <GarageItemSearchField
        value={value}
        ariaLabel="Ô tìm"
        field={field}
        onTextChange={setValue}
        onPick={(pick) => {
          // Như bảng dòng: chọn xong thì ô được điền lại bằng mã/tên từ danh mục
          setValue(
            field === LineItemSearchFieldKind.CODE
              ? pick.itemCode
              : pick.itemName,
          );
          onPick(pick);
        }}
      />
    </QueryClientProvider>
  );
}

describe("GarageItemSearchField", () => {
  beforeEach(() => vi.mocked(listGarageItemOptions).mockClear());

  it.each([LineItemSearchFieldKind.NAME, LineItemSearchFieldKind.CODE])(
    "ô %s: gõ chữ thì tìm trên danh mục, chọn gợi ý trả đủ mã, tên, ĐVT, loại, đơn giá",
    async (field) => {
      const onPick = vi.fn();
      render(<Harness field={field} onPick={onPick} />);
      const input = screen.getByLabelText("Ô tìm");
      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: "nhớt" } });
      const label =
        field === LineItemSearchFieldKind.NAME ? "Thay nhớt" : "DV-THAY-NHOT";
      const option = await screen.findByText(label, {}, { timeout: 2000 });
      expect(listGarageItemOptions).toHaveBeenCalledWith("nhớt");
      fireEvent.click(option);
      expect(onPick).toHaveBeenCalledWith({
        itemCode: "DV-THAY-NHOT",
        itemName: "Thay nhớt",
        unit: "Lần",
        itemType: "DV",
        unitPrice: 150000,
      });
    },
  );

  it("giá trị có sẵn (nạp dòng cũ) không gọi API tìm", async () => {
    render(
      <Harness
        field={LineItemSearchFieldKind.NAME}
        onPick={vi.fn()}
        initialValue="Đèn pha trước trái"
      />,
    );
    await waitDebounce();
    expect(listGarageItemOptions).not.toHaveBeenCalled();
  });

  it("gõ rồi chọn gợi ý chỉ gọi API một lần, ô được điền lại không gọi thêm", async () => {
    render(<Harness field={LineItemSearchFieldKind.NAME} onPick={vi.fn()} />);
    const input = screen.getByLabelText("Ô tìm");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "nhớt" } });
    fireEvent.click(
      await screen.findByText("Thay nhớt", {}, { timeout: 2000 }),
    );
    await waitDebounce();
    expect(input).toHaveValue("Thay nhớt");
    expect(listGarageItemOptions).toHaveBeenCalledTimes(1);
  });
});
