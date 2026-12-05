import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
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
    },
  ]),
}));

function Harness({
  field,
  onPick,
}: {
  field: LineItemSearchFieldKind;
  onPick: (pick: unknown) => void;
}) {
  const [value, setValue] = React.useState("");
  return (
    <QueryClientProvider client={new QueryClient()}>
      <GarageItemSearchField
        value={value}
        ariaLabel="Ô tìm"
        field={field}
        onTextChange={setValue}
        onPick={onPick}
      />
    </QueryClientProvider>
  );
}

describe("GarageItemSearchField", () => {
  it.each([LineItemSearchFieldKind.NAME, LineItemSearchFieldKind.CODE])(
    "ô %s: gõ chữ thì tìm trên danh mục, chọn gợi ý trả đủ mã, tên, ĐVT, loại",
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
      });
    },
  );
});
